from pydantic import BaseModel, Field
from typing import Optional


class SolveRequest(BaseModel):
    expression: str = Field(..., description="Expressão matemática em sintaxe SymPy")
    variable: str = Field(default="x", description="Variável de integração")


class Step(BaseModel):
    step_number: int
    description: str
    expression: str
    expression_latex: str


class SolutionResponse(BaseModel):
    expression: str
    technique: str
    technique_name: str
    steps: list[Step]
    result: str
    result_latex: str


class ErrorResponse(BaseModel):
    error: str
    message: str
    detail: Optional[str] = None
