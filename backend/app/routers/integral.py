from fastapi import APIRouter, HTTPException
from app.models.schemas import SolveRequest, SolutionResponse, ErrorResponse
from app.services.integral_solver import solve_integral
from app.models.schemas import DefiniteRequest, DefiniteResponse, PreparedIntegral
from app.services.definite_solver import solve_definite, prepare_integral
from starlette.concurrency import run_in_threadpool

router = APIRouter(prefix="/api/v1/integral", tags=["integral"])


@router.post("/definite/prepare", response_model=PreparedIntegral, summary="Valida função e limites para o laboratório")
async def prepare_defined(request: DefiniteRequest):
    try:
        return await run_in_threadpool(prepare_integral, request.expression, request.variable, request.lower_bound, request.upper_bound)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except NotImplementedError as exc:
        raise HTTPException(status_code=501, detail={"error": "unsupported_domain", "message": str(exc)}) from exc


@router.post("/definite/solve", response_model=DefiniteResponse, summary="Avalia uma integral definida pelo Teorema Fundamental")
async def solve_defined(request: DefiniteRequest):
    try:
        return await run_in_threadpool(solve_definite, request.expression, request.variable, request.lower_bound, request.upper_bound)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except NotImplementedError as exc:
        raise HTTPException(status_code=501, detail={"error": "unsupported_definite_integral", "message": str(exc)}) from exc


@router.post(
    "/solve",
    response_model=SolutionResponse,
    summary="Resolve uma integral indefinida com passos didáticos",
)
async def solve(request: SolveRequest):
    try:
        solution = solve_integral(request.expression, request.variable)
        return solution
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except NotImplementedError as e:
        raise HTTPException(
            status_code=501,
            detail={"error": "unsupported_technique", "message": str(e)}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {e}")
