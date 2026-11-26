import asyncio
import json

import pytest
import sympy as sp

from app.models.applications import ApplicationRequest, SurfaceRequest
from app.services.applications import prepare_application, solve_application, prepare_surface


@pytest.mark.parametrize('body,expected', [
    ({'f':'x','g':'x^2'}, sp.Rational(1,6)),
    ({'f':'x','a':'-1'}, 1),
    ({'f':'x','g':'x'}, 0),
    ({'f':'sin(x)','g':'cos(x)','b':'pi'}, 2*sp.sqrt(2)),
    ({'kind':'volume','f':'sqrt(x)','b':'4'}, 8*sp.pi),
    ({'kind':'volume','f':'2','g':'1'}, 3*sp.pi),
    ({'kind':'volume','f':'1','g':'-1'}, sp.pi),
    ({'kind':'volume','f':'x','axis':'vertical'}, 2*sp.pi/3),
    ({'kind':'volume','f':'2','g':'1','k':'3'}, 3*sp.pi),
    ({'kind':'volume','f':'-2','g':'-1'}, 3*sp.pi),
    ({'kind':'volume','f':'x','g':'-x','a':'-1'}, 2*sp.pi/3),
    ({'kind':'arc','f':'x'}, sp.sqrt(2)),
    ({'kind':'surface','f':'1','b':'2'}, 4*sp.pi),
    ({'kind':'surface','f':'x'}, sp.sqrt(2)*sp.pi),
    ({'kind':'surface','f':'x','axis':'vertical'}, sp.sqrt(2)*sp.pi),
])
def test_known_measures(body, expected):
    result = solve_application(ApplicationRequest(**body))
    assert result.numeric_value == pytest.approx(float(expected))
    assert sp.simplify(sp.sympify(result.result.replace('^','**'))-expected) == 0
    assert [s.step_number for s in result.steps] == list(range(1,len(result.steps)+1))


def test_signed_area_and_complete_crossings():
    result = solve_application(ApplicationRequest(f='x',a='-1'))
    assert result.signed_value_latex == '0'
    assert result.intersections == ['0']
    assert result.partitions == ['-1','0','1']
    tangent = solve_application(ApplicationRequest(f='(x-1)^2',a='0',b='2'))
    assert tangent.intersections == ['1']
    assert tangent.numeric_value == pytest.approx(2/3)


@pytest.mark.parametrize('body',[
    {'f':'1/x','a':'-1'}, {'f':'x/x','a':'-1'}, {'f':'sqrt(x)','a':'-1'},
    {'f':'x','a':'1','b':'0'}, {'f':'x','a':'1','b':'1'},
    {'f':'x','b':'10001'}, {'f':'x','k':'x'},
    {'kind':'arc','f':'sqrt(x)'},
    {'kind':'surface','f':'sqrt(x)'},
    {'kind':'volume','f':'x','axis':'vertical','a':'-1','b':'1'},
    {'f':"__import__('os')"},
])
def test_reject_invalid_geometry(body):
    with pytest.raises(ValueError): solve_application(ApplicationRequest(**body))


def test_uncertified_crossings_do_not_claim_exactness(monkeypatch):
    x=sp.Symbol('x',real=True)
    monkeypatch.setattr(sp,'solveset',lambda *args,**kwargs: sp.ConditionSet(x,sp.Eq(sp.sin(x),x),sp.S.Reals))
    with pytest.raises(NotImplementedError,match='certificar'):
        solve_application(ApplicationRequest(f='x'))


def test_unsupported_primitive_preserves_preparation(monkeypatch):
    request=ApplicationRequest(kind='arc',f='x')
    assert prepare_application(request).f.a == 0
    monkeypatch.setattr(sp,'integrate',lambda expr,x:sp.Integral(expr,x))
    with pytest.raises(NotImplementedError,match='primitiva'):solve_application(request)


def test_exact_annotations_and_named_surface_tree():
    prepared=prepare_application(ApplicationRequest(f='sin(x)',b='pi',annotations=[{'x':'pi/4','y':'sqrt(2)/2','label':'P'}]))
    assert prepared.annotations[0].x == pytest.approx(float(sp.pi/4))
    assert prepared.annotations[0].y == pytest.approx(float(sp.sqrt(2)/2))
    surface=prepare_surface(SurfaceRequest(expression='x^2+y^2'))
    assert surface.tree.children[1].children[0].value == 'y'
    assert surface.bounds == [[-1,1],[-1,1]]
    assert prepare_surface(SurfaceRequest(expression='sqrt(x)+y')).tree.op == 'add'
    with pytest.raises(ValueError):prepare_surface(SurfaceRequest(expression='z+x'))
    with pytest.raises(ValueError):prepare_surface(SurfaceRequest(x_min='1',x_max='1'))


@pytest.mark.parametrize('expression',[
    'x^2+y^2',
    'sin(x)*cos(y)',
    'x^2*y+y^3',
])
def test_surface_gradient_fields_present(expression):
    surface = prepare_surface(SurfaceRequest(expression=expression))
    assert len(surface.gradient_x_latex) > 0
    assert len(surface.gradient_y_latex) > 0


def test_surface_gradient_paraboloid():
    x, y = sp.symbols('x y')
    surface = prepare_surface(SurfaceRequest(expression='x^2+y^2'))
    # Verify symbolic correctness by re-deriving and comparing LaTeX
    from app.services.latex_utils import to_latex
    expected_gx = to_latex(sp.diff(x**2 + y**2, x))
    expected_gy = to_latex(sp.diff(x**2 + y**2, y))
    assert surface.gradient_x_latex == expected_gx
    assert surface.gradient_y_latex == expected_gy


@pytest.mark.parametrize('path,body,status',[
    ('applications/prepare',{'f':'x'},200),
    ('applications/solve',{'f':'x','g':'x^2'},200),
    ('applications/solve',{'f':'1/x','a':'-1'},422),
    ('plots/surface/prepare',{'expression':'x+y'},200),
    ('applications/prepare',{'f':'x','annotations':[{'x':'0'}]*9},422),
])
def test_http_routes(path,body,status):
    from app.main import app
    async def request():
        messages=[]
        async def receive():return {'type':'http.request','body':json.dumps(body).encode(),'more_body':False}
        async def send(message):messages.append(message)
        endpoint='/api/v1/'+path
        await app({'type':'http','asgi':{'version':'3.0'},'http_version':'1.1','method':'POST','scheme':'http','path':endpoint,'raw_path':endpoint.encode(),'query_string':b'','headers':[(b'content-type',b'application/json')],'server':('test',80),'client':('test',1)},receive,send)
        assert messages[0]['status']==status
        response=json.loads(b''.join(m.get('body',b'') for m in messages[1:]))
        if path=='applications/solve' and status==200:assert response['result']=='1/6'
    asyncio.run(request())


def test_actual_timeout_terminates_its_worker(monkeypatch):
    import multiprocessing as mp
    from fastapi import HTTPException
    from app.routers import applications
    before={child.pid for child in mp.active_children()}
    monkeypatch.setattr(applications,'TIMEOUT_SECONDS',0.001)
    with pytest.raises(HTTPException) as error:
        applications.bounded_operation('solve',ApplicationRequest(f='x'))
    assert error.value.status_code==501
    assert {child.pid for child in mp.active_children()}==before


def test_shared_fixtures_match_actual_services():
    from pathlib import Path
    from tests.export_application_fixtures import export_cases
    fixture=Path(__file__).resolve().parents[2]/'frontend/tests/fixtures/application-cases.json'
    assert json.loads(fixture.read_text(encoding='utf-8'))==export_cases()
