from fastapi import APIRouter, HTTPException
from app.models.schemas import SolveRequest, SolutionResponse
from app.services.derivative_solver import solve_derivative

router = APIRouter(prefix="/api/v1/derivative", tags=["derivative"])


@router.post(
    "/solve",
    response_model=SolutionResponse,
    summary="Calcula a derivada de uma expressão com passos didáticos",
)
async def solve(request: SolveRequest):
    try:
        return solve_derivative(request.expression, request.variable)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro interno: {e}")
