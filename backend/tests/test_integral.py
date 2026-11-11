import pytest
from app.services.integral_solver import solve_integral


# ── Integrais Imediatas ──────────────────────────────────────────────────────

def test_integral_power():
    sol = solve_integral("x^2")
    assert sol.result == "x^3/3 + K"
    assert sol.expression == "x^2"
    assert r"$\int x^n" in sol.steps[0].description
    assert sol.technique in ("immediate", "quasi_immediate")


def test_integral_constant():
    sol = solve_integral("5")
    assert "5*x" in sol.result or "5x" in sol.result


def test_integral_exp():
    sol = solve_integral("exp(x)")
    assert "exp(x)" in sol.result


def test_integral_sin():
    sol = solve_integral("sin(x)")
    assert "cos(x)" in sol.result


def test_integral_cos():
    sol = solve_integral("cos(x)")
    assert "sin(x)" in sol.result


def test_integral_one_over_x():
    sol = solve_integral("1/x")
    assert "log" in sol.result.lower() or "ln" in sol.result.lower()


# ── Integração por Partes ─────────────────────────────────────────────────────

def test_integral_x_exp():
    sol = solve_integral("x * exp(x)")
    # Resultado esperado: exp(x)*(x-1)
    assert "exp(x)" in sol.result
    assert sol.technique == "integration_by_parts"
    assert len(sol.steps) >= 2


def test_integral_x_sin():
    sol = solve_integral("x * sin(x)")
    assert sol.technique == "integration_by_parts"
    assert len(sol.steps) >= 2


# ── Passos ────────────────────────────────────────────────────────────────────

def test_steps_have_descriptions():
    sol = solve_integral("x^3")
    for step in sol.steps:
        assert len(step.description) > 5
        assert step.expression_latex != ""


def test_steps_numbered_sequentially():
    sol = solve_integral("x * exp(x)")
    for i, step in enumerate(sol.steps, 1):
        assert step.step_number == i


# ── Erros ─────────────────────────────────────────────────────────────────────

def test_invalid_expression_raises():
    with pytest.raises(ValueError):
        solve_integral("x **")


def test_result_contains_C():
    sol = solve_integral("x^2")
    assert "+ K" in sol.result or "+K" in sol.result
