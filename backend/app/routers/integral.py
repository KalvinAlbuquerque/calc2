from fastapi import APIRouter, HTTPException
from app.models.schemas import SolveRequest, SolutionResponse, ErrorResponse
from app.services.integral_solver import solve_integral

router = APIRouter(prefix="/api/v1/integral", tags=["integral"])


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
