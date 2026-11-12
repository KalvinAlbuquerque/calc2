"""Export real API-shaped data for independent TypeScript integration checks."""
import json
from pathlib import Path

from app.models.applications import ApplicationRequest, SurfaceRequest
from app.services.applications import prepare_application, solve_application, prepare_surface

CASES = [
    dict(f='x', g='x^2'),
    dict(f='x', a='-1'),
    dict(f='sin(x)', g='cos(x)', b='pi', annotations=[dict(x='pi/4', y='sqrt(2)/2', label='P')]),
    dict(kind='volume', f='sqrt(x)', b='4'),
    dict(kind='volume', f='2', g='1'),
    dict(kind='volume', f='1', g='-1'),
    dict(kind='volume', f='x', axis='vertical'),
    dict(kind='volume', f='2', g='1', k='3'),
    dict(kind='arc', f='x'),
    dict(kind='surface', f='1', b='2'),
]


def export_cases():
    cases=[]
    for body in CASES:
        request=ApplicationRequest(**body)
        cases.append(dict(prepared=prepare_application(request).model_dump(), result=solve_application(request).model_dump()))
    surfaces=[prepare_surface(SurfaceRequest(expression=expression)).model_dump() for expression in ['x^2+y^2','sqrt(x)+y','sin(x)*cos(y)']]
    return dict(applications=cases,surfaces=surfaces)


if __name__ == '__main__':
    target=Path(__file__).resolve().parents[2]/'frontend/tests/fixtures/application-cases.json'
    target.write_text(json.dumps(export_cases(),ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(f'Exported {len(CASES)} applications and 3 surfaces to {target}')
