from fastapi import APIRouter, HTTPException

from app.models.schemas import PartialRequest, PartialResponse
from app.services.partial_solver import solve_partial

router = APIRouter()


@router.post('/solve', response_model=PartialResponse)
async def partial_solve(request: PartialRequest):
    try:
        return solve_partial(request)
    except NotImplementedError as exc:
        raise HTTPException(status_code=501, detail={'error': 'unsupported_partial', 'message': str(exc)})
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
