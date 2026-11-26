"""Bound CPU-heavy symbolic work in a disposable process, also on Windows."""
import multiprocessing as mp

from fastapi import APIRouter, HTTPException
from starlette.concurrency import run_in_threadpool

from app.models.applications import (
    ApplicationRequest, ApplicationResult, CentroidRequest, CentroidResult,
    PreparedApplication, SurfaceRequest, PreparedSurface,
)

router = APIRouter(prefix='/api/v1', tags=['applications'])
TIMEOUT_SECONDS = 12


def _worker(connection, operation, payload):
    from app.services.applications import prepare_application, solve_application, prepare_surface
    from app.models.applications import CentroidCurvesRequest, CentroidPolygonRequest
    from app.services.centroid import centroid_curves, centroid_polygon
    try:
        operations = {
            'prepare': (prepare_application, ApplicationRequest),
            'solve': (solve_application, ApplicationRequest),
            'surface': (prepare_surface, SurfaceRequest),
            'centroid': (centroid_curves, CentroidCurvesRequest) if payload.get('mode') == 'curves'
            else (centroid_polygon, CentroidPolygonRequest),
        }
        function, model = operations[operation]
        result = function(model.model_validate(payload))
        connection.send(('ok', result.model_dump()))
    except ValueError as exc: connection.send(('invalid', str(exc)))
    except NotImplementedError as exc: connection.send(('unsupported', str(exc)))
    except Exception: connection.send(('unsupported', 'Não foi possível concluir esta operação simbólica. Simplifique a função ou reduza o intervalo.'))
    finally: connection.close()


def bounded_operation(operation, request):
    context = mp.get_context('spawn')
    reader, writer = context.Pipe(duplex=False)
    process = context.Process(target=_worker, args=(writer, operation, request.model_dump()), daemon=True)
    try:
        process.start()
        writer.close()
        if not reader.poll(TIMEOUT_SECONDS):
            raise HTTPException(501, detail={'message': 'O cálculo excedeu 12 segundos. Simplifique a expressão ou reduza o intervalo; o gráfico aplicado foi mantido.'})
        status, result = reader.recv()
        if status != 'ok':
            raise HTTPException(422 if status == 'invalid' else 501, detail={'message': result})
        return result
    except EOFError as exc:
        raise HTTPException(501, detail={'message': 'O cálculo foi interrompido. Simplifique a expressão.'}) from exc
    finally:
        if process.is_alive(): process.terminate()
        if process.pid is not None: process.join(timeout=1)
        reader.close()
        writer.close()


@router.post('/applications/prepare', response_model=PreparedApplication)
async def prepare(request: ApplicationRequest):
    return await run_in_threadpool(bounded_operation, 'prepare', request)


@router.post('/applications/solve', response_model=ApplicationResult)
async def solve(request: ApplicationRequest):
    return await run_in_threadpool(bounded_operation, 'solve', request)


@router.post('/applications/centroid', response_model=CentroidResult)
async def centroid(request: CentroidRequest):
    return await run_in_threadpool(bounded_operation, 'centroid', request)


@router.post('/plots/surface/prepare', response_model=PreparedSurface)
async def surface(request: SurfaceRequest):
    return await run_in_threadpool(bounded_operation, 'surface', request)
