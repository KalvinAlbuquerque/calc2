from sympy import (
    symbols, diff, latex, sympify, sin, cos, tan, cot, sec, csc,
    exp, log, sqrt, Mul, Pow, Add, Symbol, Rational, Integer, Float,
    asin, acos, atan, acot, asec, acsc, Number, pi, E
)
from sympy import SympifyError
from app.models.schemas import Step, SolutionResponse
from app.services.latex_utils import to_latex


def _tex(expr) -> str:
    return to_latex(expr)


def _step(num: int, desc: str, expr_str: str, expr_tex: str) -> Step:
    return Step(
        step_number=num,
        description=desc,
        expression=expr_str,
        expression_latex=expr_tex,
    )


# ── Detector de tipo de regra ────────────────────────────────────────────────

def _is_constant_multiple(expr, x):
    if not isinstance(expr, Mul):
        return False
    consts = [a for a in expr.args if not a.has(x)]
    varis = [a for a in expr.args if a.has(x)]
    return bool(consts) and len(varis) == 1


def _is_quotient(expr, x):
    """Detecta f/g representado como f * g^(-1)."""
    if not isinstance(expr, Mul):
        return False
    neg_pows = [a for a in expr.args if isinstance(a, Pow) and a.args[1] == Integer(-1)]
    pos_parts = [a for a in expr.args if not (isinstance(a, Pow) and a.args[1] == Integer(-1))]
    return bool(neg_pows) and bool(pos_parts)


def _split_quotient(expr, x):
    """Retorna (numerador, denominador)."""
    neg_pows = [a for a in expr.args if isinstance(a, Pow) and a.args[1] == Integer(-1)]
    pos_parts = [a for a in expr.args if not (isinstance(a, Pow) and a.args[1] == Integer(-1))]
    num = Mul(*pos_parts)
    den = Mul(*[a.args[0] for a in neg_pows])
    return num, den


# ── Gerador de passos ────────────────────────────────────────────────────────

def _generate_steps(expr, x) -> list[Step]:
    steps: list[Step] = []

    # 1. Constante
    if not expr.has(x):
        steps.append(_step(1,
            "A expressão não contém a variável de derivação — é uma constante. A derivada de qualquer constante é zero.",
            "0", "0"
        ))
        return steps

    # 2. Variável simples
    if expr == x:
        steps.append(_step(1,
            "A derivada da variável em relação a ela mesma é um.",
            "1", "1"
        ))
        return steps

    # 3. Soma / Diferença
    if isinstance(expr, Add):
        terms = expr.args
        terms_tex = " + ".join([f"\\frac{{d}}{{dx}}\\left({_tex(t)}\\right)" for t in terms])
        steps.append(_step(1,
            "A expressão é uma soma. Pela linearidade da derivada, derivamos cada parcela separadamente.",
            " + ".join([f"d/dx({t})" for t in terms]),
            terms_tex
        ))
        for i, term in enumerate(terms, 2):
            d_term = diff(term, x)
            sign = "+" if i > 2 else ""
            steps.append(_step(i,
                f"Derivamos a parcela {i - 1}, ${_tex(term)}$.",
                f"d/dx({term}) = {d_term}",
                f"\\frac{{d}}{{dx}}\\left({_tex(term)}\\right) = {_tex(d_term)}"
            ))
        result = diff(expr, x)
        steps.append(_step(len(steps) + 1,
            "Reunimos todas as parcelas derivadas e simplificamos.",
            str(result), _tex(result)
        ))
        return steps

    # 4. Constante × função
    if _is_constant_multiple(expr, x):
        consts = [a for a in expr.args if not a.has(x)]
        varis = [a for a in expr.args if a.has(x)]
        c = Mul(*consts)
        f = varis[0]
        df = diff(f, x)
        result = diff(expr, x)
        steps.append(_step(1,
            "Identificamos constante multiplicando função. $\\frac{d}{dx}(cf) = cf'$.",
            f"d/dx({c}·{f}) = {c}·d/dx({f})",
            f"\\frac{{d}}{{dx}}\\left({_tex(c)} \\cdot {_tex(f)}\\right) = {_tex(c)} \\cdot \\frac{{d}}{{dx}}\\left({_tex(f)}\\right)"
        ))
        steps.append(_step(2,
            f"Derivamos $f(x) = {_tex(f)}$.",
            f"f'(x) = {df}",
            f"f'(x) = {_tex(df)}"
        ))
        steps.append(_step(3,
            "Multiplicamos pela constante.",
            str(result), _tex(result)
        ))
        return steps

    # 5. Quociente
    if _is_quotient(expr, x):
        u, v = _split_quotient(expr, x)
        du = diff(u, x)
        dv = diff(v, x)
        result = diff(expr, x)
        steps.append(_step(1,
            "Identificamos um quociente. Regra do quociente: $\\left(\\frac{u}{v}\\right)' = \\frac{u'v-uv'}{v^2}$.",
            f"u = {u},  v = {v}",
            f"u = {_tex(u)}, \\quad v = {_tex(v)}"
        ))
        steps.append(_step(2,
            "Calculamos $u'$ e $v'$.",
            f"u' = {du},  v' = {dv}",
            f"u' = {_tex(du)}, \\quad v' = {_tex(dv)}"
        ))
        num_expr = f"({du})·({v}) − ({u})·({dv})"
        num_tex = f"({_tex(du)}) \\cdot ({_tex(v)}) - ({_tex(u)}) \\cdot ({_tex(dv)})"
        steps.append(_step(3,
            "Aplicamos a fórmula: o numerador é $u'v-uv'$.",
            num_expr,
            f"\\frac{{ {num_tex} }}{{ \\left({_tex(v)}\\right)^2 }}"
        ))
        steps.append(_step(4,
            "Simplificamos o resultado.",
            str(result), _tex(result)
        ))
        return steps

    # 6. Produto
    if isinstance(expr, Mul) and all(a.has(x) for a in expr.args):
        args = list(expr.args)
        u = args[0]
        v = Mul(*args[1:]) if len(args) > 2 else args[1]
        du = diff(u, x)
        dv = diff(v, x)
        result = diff(expr, x)
        steps.append(_step(1,
            "Identificamos produto de funções. Regra do produto: $(uv)' = u'v+uv'$.",
            f"u = {u},  v = {v}",
            f"u = {_tex(u)}, \\quad v = {_tex(v)}"
        ))
        steps.append(_step(2,
            "Calculamos $u'$ e $v'$ separadamente.",
            f"u' = {du},  v' = {dv}",
            f"u' = {_tex(du)}, \\quad v' = {_tex(dv)}"
        ))
        intermediate_tex = f"({_tex(du)}) \\cdot ({_tex(v)}) + ({_tex(u)}) \\cdot ({_tex(dv)})"
        steps.append(_step(3,
            "Aplicamos: $(uv)' = u'v+uv'$.",
            f"({du})·({v}) + ({u})·({dv})",
            intermediate_tex
        ))
        steps.append(_step(4,
            "Simplificamos.",
            str(result), _tex(result)
        ))
        return steps

    # 7. Potência
    if isinstance(expr, Pow):
        base, exp_val = expr.args

        # xⁿ — regra da potência simples
        if base == x and not exp_val.has(x):
            result = diff(expr, x)
            steps.append(_step(1,
                f"Regra da potência: $\\frac{{d}}{{dx}}(x^n) = nx^{{n-1}}$. Aqui $n = {_tex(exp_val)}$.",
                f"d/dx(x^{exp_val}) = {exp_val}·x^{exp_val - 1}",
                f"\\frac{{d}}{{dx}}\\left(x^{{{_tex(exp_val)}}}\\right) = {_tex(exp_val)} \\cdot x^{{{_tex(exp_val - 1)}}}"
            ))
            steps.append(_step(2, "Resultado simplificado.", str(result), _tex(result)))
            return steps

        # f(x)ⁿ — regra da cadeia + potência
        if not exp_val.has(x):
            du = diff(base, x)
            result = diff(expr, x)
            steps.append(_step(1,
                f"Regra da cadeia com potência: $\\frac{{d}}{{dx}}(u^n) = nu^{{n-1}}u'$. Aqui $u = {_tex(base)}$ e $n = {_tex(exp_val)}$.",
                f"u = {base},  u' = {du}",
                f"u = {_tex(base)}, \\quad u' = {_tex(du)}"
            ))
            int_tex = f"{_tex(exp_val)} \\cdot \\left({_tex(base)}\\right)^{{{_tex(exp_val - 1)}}} \\cdot {_tex(du)}"
            steps.append(_step(2,
                "Aplicamos $nu^{n-1}u'$.",
                f"{exp_val}·({base})^{exp_val - 1}·({du})",
                int_tex
            ))
            steps.append(_step(3, "Simplificamos.", str(result), _tex(result)))
            return steps

        # aˣ — exponencial de base constante
        if not base.has(x):
            df = diff(exp_val, x)
            result = diff(expr, x)
            steps.append(_step(1,
                f"Derivada de $a^u$ pela regra da cadeia. $\\frac{{d}}{{dx}}(a^u) = a^u\\ln(a)u'$, com $a = {_tex(base)}$ e $u = {_tex(exp_val)}$.",
                f"u = {exp_val},  u' = {df}",
                f"u = {_tex(exp_val)}, \\quad u' = {_tex(df)}"
            ))
            steps.append(_step(2,
                "Aplicamos a fórmula.",
                str(result), _tex(result)
            ))
            return steps

    # 8. Funções elementares (trig, exp, log) + regra da cadeia
    FUNC_TABLE = {
        sin:  ("sin(u)",    "\\sin(u)",  "cos(u)",        "\\cos(u)"),
        cos:  ("cos(u)",    "\\cos(u)",  "-sin(u)",       "-\\sin(u)"),
        tan:  ("tan(u)",    "\\tan(u)",  "sec²(u)",       "\\sec^2(u)"),
        cot:  ("cot(u)",    "\\cot(u)",  "-csc²(u)",      "-\\csc^2(u)"),
        sec:  ("sec(u)",    "\\sec(u)",  "sec(u)·tan(u)", "\\sec(u)\\tan(u)"),
        csc:  ("csc(u)",    "\\csc(u)",  "-csc(u)·cot(u)","−\\csc(u)\\cot(u)"),
        exp:  ("e^u",       "e^{u}",     "e^u",           "e^{u}"),
        log:  ("ln(u)",     "\\ln(u)",   "1/u",           "\\frac{1}{u}"),
        asin: ("arcsen(u)", "\\arcsin(u)","1/√(1−u²)",    "\\frac{1}{\\sqrt{1-u^2}}"),
        acos: ("arccos(u)", "\\arccos(u)","-1/√(1−u²)",   "-\\frac{1}{\\sqrt{1-u^2}}"),
        atan: ("arctg(u)",  "\\arctan(u)","1/(1+u²)",     "\\frac{1}{1+u^2}"),
    }
    for func_class, (f_str, f_tex, df_str, df_tex) in FUNC_TABLE.items():
        if isinstance(expr, func_class):
            arg = expr.args[0]
            result = diff(expr, x)

            if arg == x:
                steps.append(_step(1,
                    f"Derivada imediata da tabela: $\\frac{{d}}{{dx}}({_tex(expr)}) = {_tex(result)}$.",
                    str(result),
                    _tex(result)
                ))
            else:
                du = diff(arg, x)
                outer_d = diff(expr.func(symbols('u')), symbols('u')).subs(symbols('u'), arg)
                steps.append(_step(1,
                    f"Função composta. Regra da cadeia: $\\frac{{d}}{{dx}}(f(u)) = f'(u)u'$. Identificamos $u = {_tex(arg)}$.",
                    f"u = {arg},  u' = {du}",
                    f"u = {_tex(arg)}, \\quad u' = {_tex(du)}"
                ))
                steps.append(_step(2,
                    f"Derivada externa: $\\frac{{d}}{{du}}({f_tex}) = {df_tex}$.",
                    f"f'(u) = {df_str.replace('u', str(arg))}",
                    f"f'({_tex(arg)}) = {_tex(outer_d)}"
                ))
                steps.append(_step(3,
                    f"Multiplicamos pela derivada interna $u' = {_tex(du)}$.",
                    str(result), _tex(result)
                ))
            return steps

    # Fallback
    result = diff(expr, x)
    steps.append(_step(1,
        "Aplicamos as regras de derivação.",
        str(result), _tex(result)
    ))
    return steps


# ── Ponto de entrada ─────────────────────────────────────────────────────────

def _parse_safe(expression: str, variable: str = "x"):
    """Parseia expressão com mensagens de erro amigáveis."""
    expr = expression.strip()
    if not expr:
        raise ValueError("Digite uma expressão matemática.")
    if expr.count('(') != expr.count(')'):
        d = expr.count('(') - expr.count(')')
        if d > 0:
            raise ValueError(f"Parêntese(s) não fechado(s): falta{'m' if d > 1 else ''} {d} ')' na expressão.")
        else:
            raise ValueError("Parêntese(s) extra(s): há ')' sem '(' correspondente.")
    if expr[-1] in ('+', '-', '*', '/', '^', '('):
        raise ValueError("Expressão incompleta: termina no meio de uma operação.")
    try:
        x = symbols(variable)
        parsed = sympify(expr)
        return x, parsed
    except (SympifyError, Exception):
        raise ValueError(
            "Não foi possível interpretar a expressão. "
            "Use a sintaxe da calculadora: sin(x), cos(x), x^2, ln(x), sqrt(x), exp(x)."
        )


def solve_derivative(expression: str, variable: str = "x") -> SolutionResponse:
    x, expr = _parse_safe(expression, variable)

    steps = _generate_steps(expr, x)
    result = diff(expr, x)

    # Garante que o último passo é o resultado final
    if steps and "resultado" not in steps[-1].description.lower() and "simplif" not in steps[-1].description.lower():
        steps.append(Step(
            step_number=len(steps) + 1,
            description="Resultado final.",
            expression=str(result),
            expression_latex=_tex(result)
        ))

    return SolutionResponse(
        expression=expression,
        technique="derivative",
        technique_name="Derivação",
        steps=steps,
        result=str(result),
        result_latex=_tex(result),
    )
