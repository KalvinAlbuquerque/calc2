import asyncio
import json

import pytest
import sympy as sp

from app.models.schemas import PartialRequest
from app.services.partial_solver import solve_partial


@pytest.mark.parametrize('expression,variables,expected', [
    ('x^2+y^2', ['x', 'y'], {'x': 2*sp.Symbol('x'), 'y': 2*sp.Symbol('y')}),
    ('sin(x)*cos(y)', ['x', 'y'], {'x': sp.cos(sp.Symbol('x'))*sp.cos(sp.Symbol('y')),
                                    'y': -sp.sin(sp.Symbol('x'))*sp.sin(sp.Symbol('y'))}),
    ('x^2*y+y^3', ['x', 'y'], {'x': 2*sp.Symbol('x')*sp.Symbol('y'),
                                 'y': sp.Symbol('x')**2 + 3*sp.Symbol('y')**2}),
    ('x^2+3*x*z+z^2', ['x', 'z'], {'x': 2*sp.Symbol('x')+3*sp.Symbol('z'),
                                     'z': 3*sp.Symbol('x')+2*sp.Symbol('z')}),
])
def test_partial_correctness(expression, variables, expected):
    result = solve_partial(PartialRequest(expression=expression, variables=variables))
    assert result.variables == variables
    assert len(result.partials) == len(variables)
    for entry in result.partials:
        v = entry.variable
        sym = sp.Symbol(v, real=True)
        computed = sp.sympify(entry.result.replace('^', '**'))
        assert sp.simplify(computed - expected[v]) == 0
        assert len(entry.steps) >= 1
        assert entry.variable_latex == v


def test_gradient_latex_present():
    result = solve_partial(PartialRequest(expression='x^2+y^2', variables=['x', 'y']))
    assert '\\nabla f' in result.gradient_latex
    assert len(result.gradient_latex) > 10


def test_steps_numbered_sequentially():
    result = solve_partial(PartialRequest(expression='x^2+y^2', variables=['x', 'y']))
    for entry in result.partials:
        for i, step in enumerate(entry.steps, 1):
            assert step.step_number == i


def test_constant_in_direction():
    result = solve_partial(PartialRequest(expression='x^2', variables=['x', 'y']))
    y_entry = next(e for e in result.partials if e.variable == 'y')
    assert y_entry.result == '0'


def test_reject_too_many_variables():
    from pydantic import ValidationError
    with pytest.raises((ValueError, ValidationError)):
        solve_partial(PartialRequest(expression='x+y', variables=['x', 'y', 'z', 'w', 'u']))


def test_reject_duplicate_variables():
    with pytest.raises(ValueError, match='duplicadas'):
        solve_partial(PartialRequest(expression='x^2', variables=['x', 'x']))


def test_reject_invalid_expression():
    with pytest.raises(ValueError):
        solve_partial(PartialRequest(expression='__import__("os")', variables=['x']))


@pytest.mark.parametrize('body,status', [
    ({'expression': 'x^2+y^2', 'variables': ['x', 'y']}, 200),
    ({'expression': 'sin(x)*cos(y)', 'variables': ['x', 'y']}, 200),
    ({'expression': '1/x', 'variables': ['x']}, 200),
    ({'expression': '', 'variables': ['x']}, 422),
    ({'expression': 'x+y', 'variables': ['x', 'y', 'z', 'w', 'u']}, 422),
])
def test_http_partial(body, status):
    from app.main import app
    async def request():
        messages = []
        async def receive(): return {'type': 'http.request', 'body': json.dumps(body).encode(), 'more_body': False}
        async def send(message): messages.append(message)
        endpoint = '/api/v1/partial/solve'
        await app(
            {'type': 'http', 'asgi': {'version': '3.0'}, 'http_version': '1.1', 'method': 'POST',
             'scheme': 'http', 'path': endpoint, 'raw_path': endpoint.encode(), 'query_string': b'',
             'headers': [(b'content-type', b'application/json')], 'server': ('test', 80), 'client': ('test', 1)},
            receive, send
        )
        assert messages[0]['status'] == status
    asyncio.run(request())
