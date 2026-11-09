import asyncio
import pytest
from sympy import Rational, pi, sympify, simplify
from fastapi import HTTPException
from app.services.definite_solver import solve_definite
from app.models.schemas import DefiniteRequest
from app.routers.integral import solve_defined


@pytest.mark.parametrize("expr,a,b,expected", [
    ("x**2", "0", "2", Rational(8, 3)),
    ("sin(x)", "0", "pi", 2),
    ("sqrt(x)", "0", "4", Rational(16, 3)),
    ("2-Abs(x-2)", "0", "4", 4),
    ("sqrt(4-(x-2)**2)", "0", "4", 2*pi),
    ("(3-x)**2", "0", "3", 9),
    ("x**2", "2", "0", -Rational(8, 3)),
    ("x**2", "1", "1", 0),
    ("x", "-1", "1", 0),
    ("1/x", "1", "2", sympify("log(2)")),
    ("1/x", "-2", "-1", -sympify("log(2)")),
    ("x", "0.5", "1", Rational(3, 8)),
])
def test_exact_integrals(expr, a, b, expected):
    result = solve_definite(expr, "x", a, b)
    assert simplify(sympify(result.result) - expected) == 0
    assert result.numeric_value == pytest.approx(float(expected))
    assert [step.step_number for step in result.steps] == [1, 2, 3]
    assert all(step.description and step.expression_latex for step in result.steps)


@pytest.mark.parametrize("expr,a,b", [
    ("1/x", "-1", "1"), ("1/x", "0", "1"), ("1/x", "0", "0"),
    ("sqrt(x)", "-1", "1"), ("log(x)", "0", "2"),
    ("x", "x", "2"), ("x", "0", "oo"), ("x", "0", "sqrt(-1)"),
    ("x +", "0", "1"), ("__import__('os')", "0", "1"),
    ("x.__class__", "0", "1"), ("x**1000", "0", "1"),
    ("x/x", "-1", "1"), ("log(x)-log(x)", "-2", "-1"),
    ("sqrt(x)**2", "-1", "1"), ("1/0", "0", "1"),
])
def test_invalid_inputs(expr, a, b):
    with pytest.raises(ValueError):
        solve_definite(expr, "x", a, b)


def test_other_variable():
    assert solve_definite("t**2", "t", 0, 2).result == "8/3"


def test_route_contract_and_error():
    request = DefiniteRequest(expression="x**2", lower_bound="0", upper_bound="2")
    result = asyncio.run(solve_defined(request))
    assert result.model_dump()["result"] == "8/3"
    with pytest.raises(HTTPException) as error:
        asyncio.run(solve_defined(DefiniteRequest(expression="1/x", lower_bound="0", upper_bound="1")))
    assert error.value.status_code == 422


def test_unsupported_primitive_returns_501(monkeypatch):
    import sympy as sp
    monkeypatch.setattr("app.services.definite_solver.sp.integrate", lambda expr, x: sp.Integral(expr, x))
    with pytest.raises(HTTPException) as error:
        asyncio.run(solve_defined(DefiniteRequest(expression="x", lower_bound="0", upper_bound="1")))
    assert error.value.status_code == 501
    assert error.value.detail["error"] == "unsupported_definite_integral"


@pytest.mark.parametrize("operation", ["solve", "prepare"])
@pytest.mark.parametrize("body,status", [
    ({"expression": "x**2", "lower_bound": "0", "upper_bound": "2"}, 200),
    ({"expression": "1/x", "lower_bound": "-1", "upper_bound": "1"}, 422),
    ({"expression": "x", "lower_bound": "0"}, 422),
])
def test_http_asgi_contract(body, status, operation):
    import json
    from app.main import app

    async def request():
        messages = []
        async def receive():
            return {"type": "http.request", "body": json.dumps(body).encode(), "more_body": False}
        async def send(message):
            messages.append(message)
        path = f"/api/v1/integral/definite/{operation}"
        await app({"type": "http", "asgi": {"version": "3.0"}, "http_version": "1.1",
                   "method": "POST", "scheme": "http", "path": path,
                   "raw_path": path.encode(), "query_string": b"",
                   "headers": [(b"content-type", b"application/json")], "server": ("test", 80), "client": ("test", 1)}, receive, send)
        assert messages[0]["status"] == status
        payload = json.loads(b"".join(m.get("body", b"") for m in messages[1:]))
        if status == 200 and operation == "solve":
            assert payload["result"] == "8/3"
            assert payload["status"] == "exact"
            assert len(payload["steps"]) == 3
        elif status == 200:
            assert payload["tree"]["op"] == "pow"
            assert payload["a"] == 0
            assert payload["b"] == 2
    asyncio.run(request())
