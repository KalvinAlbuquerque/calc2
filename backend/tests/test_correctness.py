"""
Validation table for integral and derivative solvers.

Each test checks:
  1. Technique classification matches expected
  2. Result is mathematically correct
  3. Steps are not the generic fallback
  4. LaTeX output uses \\ln (not \\log)

Run with:  pytest tests/test_correctness.py -v
"""

import pytest
from sympy import symbols, sympify, integrate, diff, simplify, Abs

x = symbols("x")


# ── Helpers ───────────────────────────────────────────────────────────────────

def _parse_result(result_str: str):
    """Strip '+ K' and remove Abs() wrappers added for display."""
    clean = result_str.replace("+ K", "").strip()
    expr = sympify(clean)
    return expr.replace(lambda e: isinstance(e, Abs), lambda e: e.args[0])


def _is_correct_integral(expr_str: str, result_str: str) -> bool:
    """d/dx(result) == integrand  (using SymPy ground-truth comparison)."""
    expected = integrate(sympify(expr_str), x)
    got = _parse_result(result_str)
    return simplify(got - expected) == 0


def _is_correct_derivative(expr_str: str, result_str: str) -> bool:
    expected = diff(sympify(expr_str), x)
    got = sympify(result_str)
    return simplify(got - expected) == 0


def _no_fallback(steps) -> bool:
    """Nenhum passo deve ter a descrição genérica de fallback."""
    FALLBACK = "resolvemos a integral aplicando as regras pertinentes"
    return all(FALLBACK not in s.description.lower() for s in steps)


# ── Tabela de integrais ───────────────────────────────────────────────────────

INTEGRAL_CASES = [
    # ── Imediatas ────────────────────────────────────────────────────────────
    ("x**2",               "immediate",       "potência x²"),
    ("x**3",               "immediate",       "potência x³"),
    ("x**5",               "immediate",       "potência x⁵"),
    ("x**(-2)",            "immediate",       "potência x⁻²"),
    ("x**(-3)",            "immediate",       "potência x⁻³"),
    ("sqrt(x)",            "immediate",       "raiz quadrada √x"),
    ("5",                  "immediate",       "constante 5"),
    ("1/x",                "immediate",       "1/x → ln|x|"),
    ("exp(x)",             "immediate",       "eˣ"),
    ("sin(x)",             "immediate",       "sin(x)"),
    ("cos(x)",             "immediate",       "cos(x)"),
    ("1/cos(x)**2",        "immediate",       "sec²(x) → tan x"),
    ("1/sin(x)**2",        "immediate",       "csc²(x) → -cot x"),
    ("1/(1+x**2)",         "immediate",       "1/(1+x²) → arctan x"),
    ("1/sqrt(1-x**2)",     "immediate",       "1/√(1-x²) → arcsin x"),
    # ── Substituição de variável ─────────────────────────────────────────────
    ("tan(x)",             "substitution",    "tan(x)"),
    ("cot(x)",             "substitution",    "cot(x)"),
    ("x/(x**2+1)",         "substitution",    "sub x/(x²+1)"),
    ("sin(x)*cos(x)",      "substitution",    "sub sin(x)cos(x)"),
    # ── Integração por partes ────────────────────────────────────────────────
    ("x*exp(x)",           "integration_by_parts", "IBP x·eˣ"),
    ("x*sin(x)",           "integration_by_parts", "IBP x·sin(x)"),
    ("x*cos(x)",           "integration_by_parts", "IBP x·cos(x)"),
    # ── Substituição trigonométrica ──────────────────────────────────────────
    ("sqrt(1-x**2)",       "trigonometric_substitution", "trig sub √(1-x²)"),
    ("sqrt(4-x**2)",       "trigonometric_substitution", "trig sub √(4-x²)"),
    # ── Quasi-imediatas ──────────────────────────────────────────────────────
    ("sin(2*x)",           "quasi_immediate", "sin(2x)"),
    ("cos(3*x)",           "quasi_immediate", "cos(3x)"),
    ("sin(3*x + 1)",       "quasi_immediate", "sin(3x+1)"),
    ("exp(2*x)",           "quasi_immediate", "e^(2x)"),
    ("exp(3*x + 1)",       "quasi_immediate", "e^(3x+1)"),
    ("(2*x + 1)**3",       "quasi_immediate", "(2x+1)³"),
    ("(3*x - 2)**(-2)",    "quasi_immediate", "(3x-2)⁻²"),
    ("1/(2*x + 1)",        "quasi_immediate", "1/(2x+1) → ln|2x+1|"),
    ("1/(3*x + 1)",        "quasi_immediate", "1/(3x+1) → ln|3x+1|"),
]


@pytest.mark.parametrize("expr_str,expected_technique,label", INTEGRAL_CASES)
def test_integral_correctness(expr_str, expected_technique, label):
    from app.services.integral_solver import solve_integral

    sol = solve_integral(expr_str)

    # 1. Técnica correta
    assert sol.technique == expected_technique, (
        f"[{label}] técnica: esperado={expected_technique!r}, "
        f"obtido={sol.technique!r}"
    )

    # 2. Resultado matematicamente correto
    assert _is_correct_integral(expr_str, sol.result), (
        f"[{label}] resultado incorreto.\n"
        f"  obtido:   {sol.result}\n"
        f"  esperado: {integrate(sympify(expr_str), x)} + K"
    )

    # 3. Passos não são fallback genérico
    assert _no_fallback(sol.steps), (
        f"[{label}] passo com descrição genérica de fallback.\n"
        f"  passo 1: {sol.steps[0].description!r}"
    )

    # 4. Resultado tem + K
    assert "+ K" in sol.result or "+K" in sol.result, (
        f"[{label}] constante de integração K ausente: {sol.result!r}"
    )

    # 5. LaTeX usa \\ln, não \\log
    assert r"\log" not in sol.result_latex, (
        f"[{label}] result_latex usa \\log em vez de \\ln: {sol.result_latex!r}"
    )


# ── Tabela de derivadas ───────────────────────────────────────────────────────

DERIVATIVE_CASES = [
    # ── Regras básicas ───────────────────────────────────────────────────────
    ("5",          "constante"),
    ("x",          "variável simples"),
    ("x**2",       "potência x²"),
    ("x**3",       "potência x³"),
    ("x**5",       "potência x⁵"),
    ("x**(-1)",    "potência x⁻¹"),
    ("x**(-2)",    "potência x⁻²"),
    ("sqrt(x)",    "raiz quadrada"),
    # ── Funções elementares ──────────────────────────────────────────────────
    ("exp(x)",     "eˣ"),
    ("log(x)",     "ln(x)"),
    ("sin(x)",     "sin(x)"),
    ("cos(x)",     "cos(x)"),
    ("tan(x)",     "tan(x)"),
    ("asin(x)",    "arcsin(x)"),
    ("acos(x)",    "arccos(x)"),
    ("atan(x)",    "arctan(x)"),
    # ── Regras combinadas (gateadas no frontend, mas o backend deve acertar) ─
    ("3*x**2",          "constante × função"),
    ("x**2 + sin(x)",   "soma"),
    ("x * exp(x)",      "produto"),
    ("sin(x) / x",      "quociente"),
    ("sin(x**2)",       "cadeia sin(u)"),
    ("exp(x**2)",       "cadeia exp(u)"),
    ("(x**2 + 1)**3",   "cadeia potência"),
]


@pytest.mark.parametrize("expr_str,label", DERIVATIVE_CASES)
def test_derivative_correctness(expr_str, label):
    from app.services.derivative_solver import solve_derivative

    sol = solve_derivative(expr_str)

    # 1. Resultado matematicamente correto
    assert _is_correct_derivative(expr_str, sol.result), (
        f"[{label}] resultado incorreto.\n"
        f"  obtido:   {sol.result}\n"
        f"  esperado: {diff(sympify(expr_str), x)}"
    )

    # 2. Passos numerados sequencialmente
    for i, step in enumerate(sol.steps, 1):
        assert step.step_number == i, (
            f"[{label}] passo {i} tem step_number={step.step_number}"
        )

    # 3. Todos os passos têm descrição e LaTeX
    for step in sol.steps:
        assert len(step.description) > 5, (
            f"[{label}] descrição muito curta no passo {step.step_number}: "
            f"{step.description!r}"
        )
        assert step.expression_latex != "", (
            f"[{label}] expression_latex vazio no passo {step.step_number}"
        )
