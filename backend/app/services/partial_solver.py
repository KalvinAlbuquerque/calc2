"""Symbolic partial derivatives with didactic steps (n variables)."""
import re

import sympy as sp
from sympy import SympifyError

from app.models.schemas import PartialEntry, PartialRequest, PartialResponse, Step
from app.services.latex_utils import to_latex

MAX_VARIABLES = 4
ALLOWED_VARS = re.compile(r'^[a-zA-Z]$')


def _tex(expr) -> str:
    return to_latex(expr)


def _step(num: int, desc: str, expr_str: str, expr_tex: str) -> Step:
    return Step(step_number=num, description=desc, expression=expr_str, expression_latex=expr_tex)


def _generate_partial_steps(expr, all_vars: list, diff_var) -> list[Step]:
    """Generate didactic steps for ∂f/∂(diff_var), treating other vars as constants."""
    x = diff_var
    steps: list[Step] = []
    other = [v for v in all_vars if v != x]

    if not expr.has(x):
        note = (f" As variáveis {', '.join(_tex(v) for v in other)} são tratadas como constantes." if other else "")
        steps.append(_step(1,
            f"A expressão não depende de ${_tex(x)}$ — é constante em relação a esta variável.{note} A derivada parcial é zero.",
            "0", "0"
        ))
        return steps

    if other:
        const_note = f" Tratamos {', '.join(_tex(v) for v in other)} como constante{'s' if len(other) > 1 else ''}."
    else:
        const_note = ""

    if expr == x:
        steps.append(_step(1,
            f"A expressão é simplesmente ${_tex(x)}$.{const_note} A derivada parcial em relação a ${_tex(x)}$ é 1.",
            "1", "1"
        ))
        return steps

    if isinstance(expr, sp.Add):
        terms = expr.args
        terms_tex = " + ".join([f"\\frac{{\\partial}}{{\\partial {_tex(x)}}}\\left({_tex(t)}\\right)" for t in terms])
        steps.append(_step(1,
            f"Soma de parcelas.{const_note} Derivamos cada termo em relação a ${_tex(x)}$ separadamente.",
            " + ".join([f"∂/∂{x}({t})" for t in terms]),
            terms_tex
        ))
        for i, term in enumerate(terms, 2):
            d_term = sp.diff(term, x)
            steps.append(_step(i,
                f"Derivamos parcialmente o termo ${_tex(term)}$ em relação a ${_tex(x)}$.",
                f"∂/∂{x}({term}) = {d_term}",
                f"\\frac{{\\partial}}{{\\partial {_tex(x)}}}\\left({_tex(term)}\\right) = {_tex(d_term)}"
            ))
        result = sp.diff(expr, x)
        steps.append(_step(len(steps) + 1,
            "Reunimos os termos e simplificamos.",
            str(result), _tex(result)
        ))
        return steps

    if isinstance(expr, sp.Mul):
        consts = [a for a in expr.args if not a.has(x)]
        varis = [a for a in expr.args if a.has(x)]
        if consts and len(varis) == 1:
            c = sp.Mul(*consts)
            f = varis[0]
            df = sp.diff(f, x)
            result = sp.diff(expr, x)
            steps.append(_step(1,
                f"${_tex(c)}$ não depende de ${_tex(x)}$ — sai da derivada como constante multiplicativa.",
                f"∂/∂{x}({c}·{f}) = {c}·∂/∂{x}({f})",
                f"\\frac{{\\partial}}{{\\partial {_tex(x)}}}\\left({_tex(c)} \\cdot {_tex(f)}\\right) = {_tex(c)} \\cdot \\frac{{\\partial}}{{\\partial {_tex(x)}}}\\left({_tex(f)}\\right)"
            ))
            steps.append(_step(2,
                f"Derivamos ${_tex(f)}$ em relação a ${_tex(x)}$.",
                f"∂f/∂{x} = {df}",
                f"\\frac{{\\partial}}{{\\partial {_tex(x)}}}\\left({_tex(f)}\\right) = {_tex(df)}"
            ))
            steps.append(_step(3, "Resultado.", str(result), _tex(result)))
            return steps

        if all(a.has(x) for a in expr.args):
            args = list(expr.args)
            u, v = args[0], sp.Mul(*args[1:]) if len(args) > 2 else args[1]
            du, dv = sp.diff(u, x), sp.diff(v, x)
            result = sp.diff(expr, x)
            steps.append(_step(1,
                f"Produto de funções que dependem de ${_tex(x)}$. Regra do produto parcial: $\\frac{{\\partial}}{{\\partial {_tex(x)}}}(uv) = \\frac{{\\partial u}}{{\\partial {_tex(x)}}}v + u\\frac{{\\partial v}}{{\\partial {_tex(x)}}}$.",
                f"u={u}, v={v}",
                f"u = {_tex(u)}, \\quad v = {_tex(v)}"
            ))
            steps.append(_step(2,
                f"Calculamos as derivadas parciais de cada fator.",
                f"∂u/∂{x}={du}, ∂v/∂{x}={dv}",
                f"\\frac{{\\partial u}}{{\\partial {_tex(x)}}} = {_tex(du)}, \\quad \\frac{{\\partial v}}{{\\partial {_tex(x)}}} = {_tex(dv)}"
            ))
            steps.append(_step(3,
                "Aplicamos a regra do produto.",
                f"({du})·({v}) + ({u})·({dv})",
                f"({_tex(du)})({_tex(v)}) + ({_tex(u)})({_tex(dv)})"
            ))
            steps.append(_step(4, "Simplificamos.", str(result), _tex(result)))
            return steps

    if isinstance(expr, sp.Pow):
        base, exp_val = expr.args
        if base == x and not exp_val.has(x):
            result = sp.diff(expr, x)
            steps.append(_step(1,
                f"Regra da potência parcial: $\\frac{{\\partial}}{{\\partial {_tex(x)}}}({_tex(x)}^n) = n{_tex(x)}^{{n-1}}$. Aqui $n={_tex(exp_val)}$.{const_note}",
                f"∂/∂{x}({x}^{exp_val}) = {exp_val}·{x}^{exp_val-1}",
                f"\\frac{{\\partial}}{{\\partial {_tex(x)}}}\\left({_tex(x)}^{{{_tex(exp_val)}}}\\right) = {_tex(exp_val)} \\cdot {_tex(x)}^{{{_tex(exp_val-1)}}}"
            ))
            steps.append(_step(2, "Resultado.", str(result), _tex(result)))
            return steps

        if not exp_val.has(x):
            du = sp.diff(base, x)
            result = sp.diff(expr, x)
            steps.append(_step(1,
                f"Regra da cadeia com potência: $\\frac{{\\partial}}{{\\partial {_tex(x)}}}(u^n) = nu^{{n-1}}\\frac{{\\partial u}}{{\\partial {_tex(x)}}}$. Aqui $u={_tex(base)}$, $n={_tex(exp_val)}$.{const_note}",
                f"u={base}, ∂u/∂{x}={du}",
                f"u = {_tex(base)}, \\quad \\frac{{\\partial u}}{{\\partial {_tex(x)}}} = {_tex(du)}"
            ))
            steps.append(_step(2,
                f"Aplicamos: $n u^{{n-1}} \\cdot \\frac{{\\partial u}}{{\\partial {_tex(x)}}}$.",
                f"{exp_val}·({base})^{exp_val-1}·({du})",
                f"{_tex(exp_val)} \\cdot \\left({_tex(base)}\\right)^{{{_tex(exp_val-1)}}} \\cdot {_tex(du)}"
            ))
            steps.append(_step(3, "Simplificamos.", str(result), _tex(result)))
            return steps

    FUNC_TABLE = {
        sp.sin:  ("\\sin(u)",   "\\cos(u)"),
        sp.cos:  ("\\cos(u)",   "-\\sin(u)"),
        sp.tan:  ("\\tan(u)",   "\\sec^2(u)"),
        sp.exp:  ("e^{u}",      "e^{u}"),
        sp.log:  ("\\ln(u)",    "\\frac{1}{u}"),
        sp.sqrt: ("\\sqrt{u}",  "\\frac{1}{2\\sqrt{u}}"),
        sp.asin: ("\\arcsin(u)","\\frac{1}{\\sqrt{1-u^2}}"),
        sp.acos: ("\\arccos(u)","-\\frac{1}{\\sqrt{1-u^2}}"),
        sp.atan: ("\\arctan(u)","\\frac{1}{1+u^2}"),
    }
    for func_class, (f_tex, df_tex) in FUNC_TABLE.items():
        if isinstance(expr, func_class):
            arg = expr.args[0]
            du = sp.diff(arg, x)
            result = sp.diff(expr, x)
            if arg == x:
                steps.append(_step(1,
                    f"Derivada parcial imediata: $\\frac{{\\partial}}{{\\partial {_tex(x)}}}({f_tex.replace('u', _tex(x))}) = {df_tex.replace('u', _tex(x))}$.{const_note}",
                    str(result), _tex(result)
                ))
            else:
                outer = sp.diff(expr.func(sp.Symbol('_u')), sp.Symbol('_u')).subs(sp.Symbol('_u'), arg)
                steps.append(_step(1,
                    f"Função composta. Regra da cadeia: $\\frac{{\\partial}}{{\\partial {_tex(x)}}}f(u) = f'(u)\\frac{{\\partial u}}{{\\partial {_tex(x)}}}$, com $u={_tex(arg)}$.{const_note}",
                    f"u={arg}, ∂u/∂{x}={du}",
                    f"u = {_tex(arg)}, \\quad \\frac{{\\partial u}}{{\\partial {_tex(x)}}} = {_tex(du)}"
                ))
                steps.append(_step(2,
                    f"Derivada externa: $\\frac{{\\partial}}{{\\partial u}}({f_tex}) = {df_tex}$.",
                    f"f'(u)={_tex(outer)}",
                    f"f'({_tex(arg)}) = {_tex(outer)}"
                ))
                steps.append(_step(3,
                    f"Multiplicamos pela derivada interna $\\frac{{\\partial u}}{{\\partial {_tex(x)}}} = {_tex(du)}$.",
                    str(result), _tex(result)
                ))
            return steps

    result = sp.diff(expr, x)
    steps.append(_step(1,
        f"Aplicamos as regras de derivação parcial em relação a ${_tex(x)}$.{const_note}",
        str(result), _tex(result)
    ))
    return steps


def _parse_multivar(expression: str, variables: list[str]):
    """Parse expression with multiple real symbols. Returns (symbols_dict, sympy_expr)."""
    expr_str = expression.strip().replace('^', '**')
    if not expr_str:
        raise ValueError("Digite uma expressão matemática.")
    if expr_str.count('(') != expr_str.count(')'):
        raise ValueError("Parênteses não balanceados na expressão.")
    sym_dict = {v: sp.Symbol(v, real=True) for v in variables}
    try:
        parsed = sp.sympify(expr_str, locals=sym_dict)
        return sym_dict, parsed
    except (SympifyError, Exception):
        raise ValueError(
            "Não foi possível interpretar a expressão. "
            "Use sintaxe de calculadora: sin(x), x^2, sqrt(y), ln(x+y), exp(x*y)."
        )


def solve_partial(request: PartialRequest) -> PartialResponse:
    variables = request.variables
    if len(variables) == 0:
        raise ValueError("Informe ao menos uma variável.")
    if len(variables) > MAX_VARIABLES:
        raise ValueError(f"Máximo de {MAX_VARIABLES} variáveis permitidas.")
    if len(set(variables)) != len(variables):
        raise ValueError("Variáveis duplicadas.")
    for v in variables:
        if not ALLOWED_VARS.match(v):
            raise ValueError(f"Variável inválida: '{v}'. Use letras únicas como x, y, z.")

    sym_dict, expr = _parse_multivar(request.expression, variables)
    all_syms = [sym_dict[v] for v in variables]

    partials: list[PartialEntry] = []
    for v in variables:
        sym = sym_dict[v]
        partial_expr = sp.diff(expr, sym)
        steps = _generate_partial_steps(expr, all_syms, sym)
        if not steps or "resultado" not in steps[-1].description.lower() and "simplif" not in steps[-1].description.lower():
            if steps and steps[-1].expression != str(partial_expr):
                steps.append(_step(len(steps) + 1, "Resultado final.", str(partial_expr), _tex(partial_expr)))
        partials.append(PartialEntry(
            variable=v,
            variable_latex=_tex(sym),
            result=str(partial_expr),
            result_latex=_tex(partial_expr),
            steps=steps,
        ))

    grad_components = ", ".join(_tex(sp.diff(expr, sym_dict[v])) for v in variables)
    grad_vars = ", ".join(_tex(sym_dict[v]) for v in variables)
    gradient_latex = f"\\nabla f = \\left({grad_components}\\right)"
    if len(variables) == 2:
        x_sym, y_sym = sym_dict[variables[0]], sym_dict[variables[1]]
        gradient_latex = (
            f"\\nabla f = \\left("
            f"\\dfrac{{\\partial f}}{{\\partial {_tex(x_sym)}}},\\;"
            f"\\dfrac{{\\partial f}}{{\\partial {_tex(y_sym)}}}"
            f"\\right) = \\left({grad_components}\\right)"
        )
    elif len(variables) > 2:
        partial_labels = ",\\;".join(
            f"\\dfrac{{\\partial f}}{{\\partial {_tex(sym_dict[v])}}}" for v in variables
        )
        gradient_latex = f"\\nabla f = \\left({partial_labels}\\right) = \\left({grad_components}\\right)"

    return PartialResponse(
        expression=request.expression,
        expression_latex=_tex(expr),
        variables=variables,
        partials=partials,
        gradient_latex=gradient_latex,
    )
