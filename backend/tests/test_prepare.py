import asyncio
import pytest
from app.models.schemas import DefiniteRequest
from app.routers.integral import prepare_defined
from app.services.definite_solver import prepare_integral
from fastapi import HTTPException


@pytest.mark.parametrize("expression,a,b", [
    ("cos(x)", "0", "pi"), ("x", "-1", "1"), ("-x**2", "-2", "2"),
    ("sin(x)", "pi", "0"), ("0", "1", "1"), ("sqrt(x)", "0", "0"),
    ("1/x", "1", "2"), ("2-Abs(x-2)", "0", "4"),
    ("sqrt(4-(x-2)**2)", "0", "4"), ("exp(-x**4)", "-1", "1"),
    ("log(x)", "1/2", "E"),
    ("tan(x)+asin(x)+acos(x)+atan(x)", "0", "1/2"),
])
def test_prepared_real_intervals(expression, a, b):
    prepared = prepare_integral(expression, "x", a, b)
    assert prepared.expression == expression
    assert prepared.tree.op
    assert prepared.expression_latex
    assert prepared.model_dump()["tree"]["op"]


@pytest.mark.parametrize("expression,a,b", [
    ("1/x", "-1", "1"), ("1/x", "0", "0"), ("x/x", "-1", "1"),
    ("sqrt(x)", "-1", "1"), ("log(x)-log(x)", "-2", "-1"),
    ("x+", "0", "1"), ("x", "0", "x"), ("x", "0", "oo"),
    ("x", "0", "1e309"), ("__import__('os')", "0", "1"),
    ("tan(x)", "0", "pi"),
])
def test_prepare_rejects_invalid_domain(expression, a, b):
    with pytest.raises(ValueError):
        prepare_integral(expression, "x", a, b)


def test_prepare_does_not_require_primitive(monkeypatch):
    def fail(*args, **kwargs):
        raise AssertionError("Preparação não deve tentar integrar.")
    monkeypatch.setattr("app.services.definite_solver.sp.integrate", fail)
    assert prepare_integral("exp(-x**4)", "x", "0", "1").tree.op == "call"


def test_prepare_preserves_exact_limits_and_original_tree():
    prepared = prepare_integral("x/x", "x", "1", "pi")
    assert prepared.upper_bound == "pi"
    assert prepared.tree.op == "div"  # Original evaluation, not simplified to 1.
    assert prepared.tree.children[0].op == "variable"


def test_prepare_route():
    result = asyncio.run(prepare_defined(DefiniteRequest(expression="cos(x)", lower_bound="0", upper_bound="pi")))
    assert result.tree.value == "cos"
    with pytest.raises(HTTPException) as error:
        asyncio.run(prepare_defined(DefiniteRequest(expression="1/x", lower_bound="-1", upper_bound="1")))
    assert error.value.status_code == 422


def test_shared_frontend_fixtures_match_real_service():
    import json
    from pathlib import Path
    fixtures = json.loads((Path(__file__).resolve().parents[2] / "frontend/tests/fixtures/lab-cases.json").read_text(encoding="utf-8"))
    for case in fixtures:
        expected = case["prepared"]
        actual = prepare_integral(expected["expression"], expected["variable"], expected["lower_bound"], expected["upper_bound"])
        assert actual.model_dump() == expected
