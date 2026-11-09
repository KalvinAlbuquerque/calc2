from pydantic import BaseModel, Field
from typing import Optional, Literal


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


class DefiniteRequest(BaseModel):
    expression: str = Field(min_length=1, max_length=500)
    variable: str = Field(default="x", pattern=r"^[a-zA-Z]$")
    lower_bound: str | float
    upper_bound: str | float


class DefiniteResponse(BaseModel):
    expression: str
    variable: str
    lower_bound: str
    upper_bound: str
    status: Literal["exact"] = "exact"
    primitive: str
    primitive_latex: str
    steps: list[Step]
    result: str
    result_latex: str
    numeric_value: float


class EvaluationNode(BaseModel):
    op: Literal["number", "variable", "add", "sub", "mul", "div", "pow", "neg", "call"]
    value: str | None = None
    children: list["EvaluationNode"] = Field(default_factory=list)


class PreparedIntegral(BaseModel):
    expression: str
    expression_latex: str
    variable: str
    lower_bound: str
    upper_bound: str
    a: float
    b: float
    tree: EvaluationNode
