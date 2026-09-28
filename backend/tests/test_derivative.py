import pytest
from app.services.derivative_solver import solve_derivative


# ── Regras básicas ────────────────────────────────────────────────────────────

def test_constant():
    sol = solve_derivative("5")
    assert sol.result == "0"
    assert "constante" in sol.steps[0].description.lower()


def test_variable():
    sol = solve_derivative("x")
    assert sol.result == "1"


def test_power_rule():
    sol = solve_derivative("x**3")
    assert "3*x**2" in sol.result or "3x" in sol.result
    assert "potência" in sol.steps[0].description.lower()


def test_power_rule_negative():
    sol = solve_derivative("x**(-2)")
    assert sol.result != "0"


def test_sum_rule():
    sol = solve_derivative("x**2 + sin(x)")
    assert "soma" in sol.steps[0].description.lower()
    assert len(sol.steps) >= 3


def test_constant_multiple():
    sol = solve_derivative("3*x**2")
    assert "constante" in sol.steps[0].description.lower()
    assert "6*x" in sol.result or "6x" in sol.result


def test_product_rule():
    sol = solve_derivative("x * sin(x)")
    assert "produto" in sol.steps[0].description.lower()
    assert len(sol.steps) >= 3


def test_quotient_rule():
    sol = solve_derivative("sin(x)/x")
    assert "quociente" in sol.steps[0].description.lower()
    assert len(sol.steps) >= 3


# ── Funções elementares ───────────────────────────────────────────────────────

def test_sin():
    sol = solve_derivative("sin(x)")
    assert "cos(x)" in sol.result


def test_cos():
    sol = solve_derivative("cos(x)")
    assert "-sin(x)" in sol.result


def test_exp():
    sol = solve_derivative("exp(x)")
    assert "exp(x)" in sol.result


def test_log():
    sol = solve_derivative("log(x)")
    assert "1/x" in sol.result or "x**(-1)" in sol.result


def test_arctan():
    sol = solve_derivative("atan(x)")
    assert sol.result != "0"


# ── Regra da cadeia ───────────────────────────────────────────────────────────

def test_chain_rule_sin():
    sol = solve_derivative("sin(x**2)")
    assert "cadeia" in sol.steps[0].description.lower()
    assert "2" in sol.result


def test_chain_rule_exp():
    sol = solve_derivative("exp(x**2)")
    assert "cadeia" in sol.steps[0].description.lower()


def test_chain_rule_power():
    sol = solve_derivative("(x**2 + 1)**3")
    assert "cadeia" in sol.steps[0].description.lower()


# ── Passos ────────────────────────────────────────────────────────────────────

def test_steps_have_descriptions():
    sol = solve_derivative("x**2 * exp(x)")
    for step in sol.steps:
        assert len(step.description) > 5
        assert step.expression_latex != ""


def test_steps_numbered_sequentially():
    sol = solve_derivative("x**2 + sin(x)")
    for i, step in enumerate(sol.steps, 1):
        assert step.step_number == i


# ── Erros ─────────────────────────────────────────────────────────────────────

def test_invalid_expression_raises():
    with pytest.raises(ValueError):
        solve_derivative("x **")
