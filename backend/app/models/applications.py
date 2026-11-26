from typing import Annotated, Literal

from pydantic import BaseModel, Field

from app.models.schemas import PreparedIntegral, Step, EvaluationNode


class Annotation(BaseModel):
    x: str = Field(min_length=1, max_length=80)
    y: str | None = Field(default=None, max_length=80)
    label: str = Field(default='', max_length=24)


class PreparedAnnotation(BaseModel):
    x: float
    y: float | None = None
    label: str


class ApplicationRequest(BaseModel):
    kind: Literal['area', 'volume', 'arc', 'surface'] = 'area'
    f: str = Field(min_length=1, max_length=300)
    g: str = Field(default='0', min_length=1, max_length=300)
    a: str = Field(default='0', min_length=1, max_length=80)
    b: str = Field(default='1', min_length=1, max_length=80)
    axis: Literal['horizontal', 'vertical'] = 'horizontal'
    k: str = Field(default='0', min_length=1, max_length=80)
    annotations: list[Annotation] = Field(default_factory=list, max_length=8)


class PreparedApplication(BaseModel):
    request: ApplicationRequest
    f: PreparedIntegral
    g: PreparedIntegral
    k: float
    annotations: list[PreparedAnnotation] = Field(default_factory=list)


class ApplicationResult(BaseModel):
    kind: Literal['area', 'volume', 'arc', 'surface']
    method: str
    formula_latex: str
    steps: list[Step]
    result: str
    result_latex: str
    numeric_value: float
    partitions: list[str]
    intersections: list[str]
    coincident: bool = False
    signed_value_latex: str | None = None
    conditions: list[str]


class CentroidCurvesRequest(BaseModel):
    mode: Literal['curves']
    f: str = Field(min_length=1, max_length=300)
    g: str = Field(min_length=1, max_length=300)
    a: str = Field(min_length=1, max_length=80)
    b: str = Field(min_length=1, max_length=80)


Coordinate = Annotated[float, Field(ge=-10000, le=10000, allow_inf_nan=False)]


class CentroidPolygonRequest(BaseModel):
    mode: Literal['polygon']
    points: list[tuple[Coordinate, Coordinate]] = Field(min_length=3, max_length=32)


CentroidRequest = Annotated[CentroidCurvesRequest | CentroidPolygonRequest, Field(discriminator='mode')]


class CentroidResult(BaseModel):
    area_latex: str
    x_latex: str
    y_latex: str
    x: float
    y: float
    steps: list[Step]
    prepared: PreparedApplication | None = None


class SurfaceRequest(BaseModel):
    expression: str = Field(default='x^2+y^2', min_length=1, max_length=300)
    x_min: str = Field(default='-1', min_length=1, max_length=80)
    x_max: str = Field(default='1', min_length=1, max_length=80)
    y_min: str = Field(default='-1', min_length=1, max_length=80)
    y_max: str = Field(default='1', min_length=1, max_length=80)


class PreparedSurface(BaseModel):
    request: SurfaceRequest
    expression_latex: str
    tree: EvaluationNode
    bounds: list[list[float]]
    gradient_x_latex: str = ''
    gradient_y_latex: str = ''
