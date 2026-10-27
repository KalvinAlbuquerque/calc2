from sympy import (
    symbols, integrate, latex, sympify, sin, cos, tan, exp, log, cot, sec, csc,
    sqrt, Rational, Mul, Pow, Add, Symbol, Function, Abs
)
from sympy.integrals.manualintegrate import manualintegrate, integral_steps
from sympy import SympifyError
from app.models.schemas import Step, SolutionResponse
from app.services.latex_utils import to_latex


def _to_latex(expr) -> str:
    return to_latex(expr)


def _add_abs_to_log_trig(expr):
    """Adiciona Abs() dentro de log() quando o argumento é função trigonométrica.
    SymPy omite o módulo, mas ∫tan(x)dx = -ln|cos(x)| exige valor absoluto."""
    return expr.replace(
        lambda e: e.func == log and e.args[0].has(sin, cos, tan, cot, sec, csc),
        lambda e: log(Abs(e.args[0]))
    )


_TECHNIQUE_NAMES = {
    "immediate": "Integral Imediata",
    "quasi_immediate": "Integral Semi-imediata",
    "substitution": "Substituição de Variável",
    "integration_by_parts": "Integração por Partes",
    "trigonometric_substitution": "Substituição Trigonométrica",
}
_TECHNIQUE_ORDER = [
    "trigonometric_substitution", "integration_by_parts",
    "substitution", "quasi_immediate", "immediate",
]


def _detect_technique(expr, x) -> tuple[str, str]:
    """
    Detecta a técnica de integração mais adequada para a expressão.
    Imediata: argumento direto x (ou polinômio simples).
    Quasi-imediata: função de argumento linear ax+b.
    Retorna (technique_id, technique_name).
    """
    from sympy import Mul, Pow, Add, log, atan, asin, acos

    from sympy import Mul, Pow, Add, log, atan, asin, acos, Rational, Wild

    # Helpers para verificar argumento de funções
    def _arg_is_x(fe):
        return bool(fe.args) and fe.args[0] == x

    def _arg_is_linear(fe):
        if not fe.args:
            return False
        arg = fe.args[0]
        if arg == x:
            return False
        if not arg.has(x):
            return False
        try:
            p = arg.as_poly(x)
            return p is not None and p.degree() == 1
        except Exception:
            return False

    # 1. Potência — verificar ANTES do bloco sqrt para não confundir sqrt(x) com trig sub
    if isinstance(expr, Pow):
        base, exp_val = expr.args
        if not exp_val.has(x):
            # base = x → imediata (x^n, sqrt(x) = x^½, etc.)
            if base == x:
                return "immediate", _TECHNIQUE_NAMES["immediate"]
            # 1/sqrt(quadrática): padrão arcsin/arctan → imediata
            if exp_val == Rational(-1, 2):
                try:
                    p = base.as_poly(x)
                    if p is not None and p.degree() == 2:
                        return "immediate", _TECHNIQUE_NAMES["immediate"]
                except Exception:
                    pass
            # (ax+b)^n → quasi-imediata
            if not exp_val.has(x):
                try:
                    p = base.as_poly(x)
                    if p is not None and p.degree() == 1:
                        return "quasi_immediate", _TECHNIQUE_NAMES["quasi_immediate"]
                except Exception:
                    pass
        if not base.has(x):
            # a^x → imediata; a^(ax+b) → quasi
            if exp_val == x:
                return "immediate", _TECHNIQUE_NAMES["immediate"]
            try:
                p = exp_val.as_poly(x)
                if p is not None and p.degree() == 1:
                    return "quasi_immediate", _TECHNIQUE_NAMES["quasi_immediate"]
            except Exception:
                pass

    # 2. Integração por partes: produto de tipos distintos
    if isinstance(expr, Mul):
        args = expr.args
        has_log = any(arg.has(log) for arg in args)
        has_poly = any(arg.is_polynomial(x) for arg in args)
        has_trig = any(arg.has(sin) or arg.has(cos) or arg.has(tan) for arg in args)
        has_exp_func = any(arg.has(exp) for arg in args)

        if (has_poly and has_log) or (has_poly and has_trig) or (has_poly and has_exp_func):
            return "integration_by_parts", _TECHNIQUE_NAMES["integration_by_parts"]

    # 3. Substituição trigonométrica: apenas sqrt(quadrática) com expoente positivo
    if isinstance(expr, Pow) and expr.args[1] == Rational(1, 2):
        base = expr.args[0]
        a = Wild("a", positive=True)
        b = Wild("b", positive=True)
        if (expr.match(sqrt(a - b * x**2)) or expr.match(sqrt(a + b * x**2))
                or expr.match(sqrt(b * x**2 - a))):
            return "trigonometric_substitution", _TECHNIQUE_NAMES["trigonometric_substitution"]

    # 4. Substituição de variável (Mul restante)
    if isinstance(expr, Mul) and len(expr.args) >= 2:
        return "substitution", _TECHNIQUE_NAMES["substitution"]

    # 5. Funções elementares
    # tan e cot requerem substituição (u=cos x / u=sin x) mesmo com arg=x — não são imediatas
    NEED_SUBSTITUTION = (tan, cot)
    ELEMENTARY = (sin, cos, tan, exp, log, asin, acos, atan, cot)
    if isinstance(expr, ELEMENTARY):
        if _arg_is_x(expr):
            if isinstance(expr, NEED_SUBSTITUTION):
                return "substitution", _TECHNIQUE_NAMES["substitution"]
            return "immediate", _TECHNIQUE_NAMES["immediate"]
        if _arg_is_linear(expr):
            return "quasi_immediate", _TECHNIQUE_NAMES["quasi_immediate"]
        return "substitution", _TECHNIQUE_NAMES["substitution"]

    # 6. Polinômio ou constante
    if expr.is_polynomial(x):
        return "immediate", _TECHNIQUE_NAMES["immediate"]

    # 7. Soma: técnica do termo mais complexo
    if isinstance(expr, Add):
        ids = {_detect_technique(t, x)[0] for t in expr.args}
        for tid in _TECHNIQUE_ORDER:
            if tid in ids:
                return tid, _TECHNIQUE_NAMES[tid]

    return "immediate", _TECHNIQUE_NAMES["immediate"]


def _build_steps_from_sympy(expr, x) -> list[Step]:
    """
    Tenta usar manualintegrate do SymPy para gerar passos reais.
    Fallback para passos genéricos se não suportado.
    """
    steps = []

    try:
        rule = integral_steps(expr, x)
        step_descs = _extract_rule_steps(rule, x)
        for i, (desc, expr_step) in enumerate(step_descs, 1):
            steps.append(Step(
                step_number=i,
                description=desc,
                expression=str(expr_step),
                expression_latex=_to_latex(expr_step)
            ))
    except Exception:
        pass

    return steps


def _extract_rule_steps(rule, x) -> list[tuple[str, object]]:
    """
    Extrai passos legíveis usando a API atual do SymPy 1.13+:
    atributos integrand/variable/eval() em vez do antigo context/n.
    """
    steps = []
    rule_type = type(rule).__name__
    result = rule.eval()

    if rule_type == "PowerRule":
        n = rule.exp
        n_symbolic = bool(getattr(n, 'free_symbols', set()))
        if n_symbolic:
            steps.append((
                "Regra da potência: ∫xⁿ dx = xⁿ⁺¹/(n+1) para n ≠ -1. "
                "Caso especial n = -1: ∫(1/x) dx = ln|x|.",
                rule.integrand
            ))
        else:
            steps.append((
                f"Regra da potência (vale para n ≠ -1): ∫xⁿ dx = xⁿ⁺¹/(n+1). Aqui n = {n}.",
                rule.integrand
            ))
        steps.append(("Resultado da regra da potência.", result))

    elif rule_type == "ReciprocalRule":
        steps.append((
            "Caso especial n = -1: ∫(1/x) dx = ln|x|. "
            "A fórmula xⁿ⁺¹/(n+1) não se aplica pois resultaria em divisão por zero.",
            rule.integrand
        ))
        steps.append(("Resultado: ln|x|.", result))

    elif rule_type == "ConstantRule":
        steps.append((
            "A expressão é uma constante. ∫c dx = c·x.",
            rule.integrand
        ))
        steps.append(("Resultado.", result))

    elif rule_type == "ConstantTimesRule":
        steps.append((
            f"Fatoramos a constante {rule.constant}: ∫c·f(x) dx = c·∫f(x) dx.",
            rule.integrand
        ))
        steps.extend(_extract_rule_steps(rule.substep, x))
        steps.append(("Multiplicamos pela constante.", result))

    elif rule_type == "AddRule":
        steps.append((
            "A integral de uma soma é a soma das integrais: ∫(f+g) dx = ∫f dx + ∫g dx.",
            rule.integrand
        ))
        for sub_rule in rule.substeps:
            steps.extend(_extract_rule_steps(sub_rule, x))
        steps.append(("Reunimos os resultados.", result))

    elif rule_type == "URule":
        u_func = rule.u_func
        du = u_func.diff(x)
        steps.append((
            f"Identificamos substituição de variável. Seja u = {u_func}, então du = {du} dx.",
            rule.integrand
        ))
        steps.append((
            "Reescrevemos a integral em termos de u.",
            rule.substep.integrand
        ))
        steps.extend(_extract_rule_steps(rule.substep, rule.u_var))
        steps.append((
            f"Substituímos u de volta por {u_func}.",
            result
        ))

    elif rule_type == "PartsRule":
        u_part = rule.u
        dv_part = rule.dv
        du_part = u_part.diff(x)
        v_part = rule.v_step.eval()
        steps.append((
            "Produto de funções: aplicamos Integração por Partes (∫u dv = uv − ∫v du).",
            rule.integrand
        ))
        steps.append((
            f"Pela regra LIATE: u = {u_part},  dv = {dv_part} dx.",
            f"u = {u_part}"
        ))
        steps.append((
            f"Calculamos: du = {du_part} dx,  v = {v_part}.",
            f"v = {v_part}"
        ))
        steps.append((
            f"Aplicamos: uv − ∫v du = ({u_part})·({v_part}) − ∫({v_part})·({du_part}) dx.",
            rule.integrand
        ))
        steps.extend(_extract_rule_steps(rule.second_step, x))
        steps.append(("Resultado final por partes.", result))

    elif rule_type in ("SinRule", "CosRule", "TrigRule"):
        steps.append(("Integral trigonométrica imediata da tabela.", rule.integrand))
        steps.append(("Resultado.", result))

    elif rule_type == "ExpRule":
        steps.append(("Integral da exponencial: ∫eˣ dx = eˣ.", rule.integrand))
        steps.append(("Resultado.", result))

    elif rule_type == "ArctanRule":
        steps.append((
            "Integral imediata da tabela: ∫1/(1+x²) dx = arctan(x).",
            rule.integrand
        ))
        steps.append(("Resultado.", result))

    elif rule_type == "ArcsinRule":
        steps.append((
            "Integral imediata da tabela: ∫1/√(1−x²) dx = arcsin(x).",
            rule.integrand
        ))
        steps.append(("Resultado.", result))

    elif rule_type == "DontKnowRule":
        # SymPy não consegue gerar passos para esta forma — descreve pela fórmula conhecida
        from sympy import cos as cos_s, sin as sin_s
        integrand = rule.integrand
        if integrand.has(cos_s) and not integrand.has(sin_s):
            desc = "Integral imediata: ∫sec²(x) dx = tan(x)  [SymPy não gera passos para esta forma]."
        elif integrand.has(sin_s) and not integrand.has(cos_s):
            desc = "Integral imediata: ∫csc²(x) dx = -cot(x)  [SymPy não gera passos para esta forma]."
        else:
            desc = "Integral imediata da tabela (forma reconhecida)."
        steps.append((desc, integrand))
        steps.append(("Resultado.", result))

    elif rule_type == "RewriteRule":
        steps.append((
            f"Reescrevemos usando identidade: {rule.integrand} = {rule.rewritten}.",
            rule.integrand
        ))
        steps.extend(_extract_rule_steps(rule.substep, x))
        steps.append(("Resultado.", result))

    elif rule_type == "TrigSubstitutionRule":
        theta = rule.theta
        func_call = rule.func(theta)
        try:
            dx_expr = func_call.diff(theta)
        except Exception:
            dx_expr = "..."
        steps.append((
            f"Substituição trigonométrica: seja x = {func_call}. "
            f"Então dx = {dx_expr} dθ.",
            rule.integrand
        ))
        steps.append((
            "Reescrevemos a integral em termos de θ usando identidades trigonométricas.",
            rule.rewritten
        ))
        steps.extend(_extract_rule_steps(rule.substep, theta))
        steps.append((
            "Retornamos para a variável original x via triângulo retângulo.",
            result
        ))

    elif rule_type == "SqrtQuadraticRule":
        from sympy import sqrt as _sqrt, Rational as _Rat, UnevaluatedExpr
        a, b, c = rule.a, rule.b, rule.c
        if c < 0 and b == 0:
            r_val = _sqrt(_Rat(a, abs(c)))
            steps.append((
                f"Radicando quadrático: √({a} − {abs(c)}x²). "
                f"Substituição: x = {r_val}·sin(θ), dx = {r_val}·cos(θ) dθ. "
                f"Identidade: 1 − sin²θ = cos²θ.",
                rule.integrand
            ))
        elif c > 0 and b == 0:
            r_val = _sqrt(_Rat(a, c))
            steps.append((
                f"Radicando quadrático: √({a} + {c}x²). "
                f"Substituição: x = {r_val}·tan(θ), dx = {r_val}·sec²(θ) dθ. "
                f"Identidade: 1 + tan²θ = sec²θ.",
                rule.integrand
            ))
        else:
            steps.append((
                f"Radicando quadrático √({c}x² + {b}x + {a}). "
                "Completamos o quadrado e aplicamos substituição trigonométrica.",
                rule.integrand
            ))
        steps.append(("Resultado após substituição e retorno à variável x.", result))

    elif rule_type == "AlternativeRule":
        if rule.alternatives:
            steps.extend(_extract_rule_steps(rule.alternatives[0], x))
        else:
            steps.append(("Resolvemos a integral aplicando as regras pertinentes.", result))

    else:
        steps.append(("Resolvemos a integral aplicando as regras pertinentes.", result))

    return steps


def _build_quasi_immediate_steps(expr, x) -> list[Step]:
    """Passos didáticos para ∫f(ax+b)dx = (1/a)·F(ax+b) + C — sem mencionar substituição."""
    from sympy import Pow, integrate

    # Identify the linear inner argument (ax+b)
    if isinstance(expr, Pow):
        base, exp_val = expr.args
        inner = base if base.has(x) else (exp_val if exp_val.has(x) else None)
    elif expr.args:
        inner = expr.args[0]
    else:
        inner = None

    if inner is None:
        return []

    # Extract a (coefficient of x in ax+b)
    a = 1
    try:
        poly = inner.as_poly(x)
        if poly and poly.degree() == 1:
            a = poly.nth(1)
    except Exception:
        pass

    base_func = expr.subs(inner, x)
    base_integral = integrate(base_func, x)

    return [
        Step(
            step_number=1,
            description=(
                f"O argumento da função não é apenas x — é '{inner}'. "
                f"Isso é uma expressão linear ax+b com a = {a}. "
                f"Usamos a regra semi-imediata."
            ),
            expression=str(expr),
            expression_latex=f"\\int {_to_latex(expr)} \\, dx"
        ),
        Step(
            step_number=2,
            description=(
                f"Da tabela de integrais (com argumento direto x): "
                f"∫{str(base_func)} dx = {str(base_integral)} + C."
            ),
            expression=f"∫ {str(base_func)} dx = {str(base_integral)} + C",
            expression_latex=(
                f"\\int {_to_latex(base_func)} \\, dx = {_to_latex(base_integral)} + C"
            )
        ),
        Step(
            step_number=3,
            description=(
                f"Regra semi-imediata: trocamos x pelo argumento '{inner}' "
                f"no resultado da tabela e dividimos por a = {a}."
            ),
            expression=f"(1/{a}) · ({str(base_integral.subs(x, inner))})",
            expression_latex=(
                f"\\frac{{1}}{{{_to_latex(a)}}} \\cdot "
                f"\\left( {_to_latex(base_integral.subs(x, inner))} \\right)"
            )
        ),
    ]


def _parse_safe(expression: str, variable: str = "x"):
    """Parseia expressão com mensagens de erro amigáveis."""
    expr = expression.strip()
    if not expr:
        raise ValueError("Digite uma expressão matemática.")
    if expr.count('(') != expr.count(')'):
        diff = expr.count('(') - expr.count(')')
        if diff > 0:
            raise ValueError(f"Parêntese(s) não fechado(s): falta{'m' if diff > 1 else ''} {diff} ')' na expressão.")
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


def solve_integral(expression: str, variable: str = "x") -> SolutionResponse:
    """
    Ponto de entrada principal do solver de integrais.
    Parseia a expressão, detecta técnica, gera passos e retorna SolutionResponse.
    """
    x, expr = _parse_safe(expression, variable)

    technique_id, technique_name = _detect_technique(expr, x)

    if technique_id == "quasi_immediate":
        steps = _build_quasi_immediate_steps(expr, x)
    else:
        steps = _build_steps_from_sympy(expr, x)

    # Sempre calcula o resultado final com SymPy como ground truth
    result = integrate(expr, x)
    result_display = _add_abs_to_log_trig(result)
    result_str = str(result_display)
    result_latex = _to_latex(result_display) + " + K"

    # Garante pelo menos um passo de resultado final
    if not steps:
        steps = [
            Step(
                step_number=1,
                description=f"Resolvemos ∫({expression}) dx pela técnica de {technique_name}.",
                expression=f"∫ {expression} dx",
                expression_latex=f"\\int {_to_latex(expr)} \\, dx"
            ),
            Step(
                step_number=2,
                description="Resultado final.",
                expression=result_str + " + K",
                expression_latex=result_latex
            )
        ]
    else:
        # Adiciona passo final explícito se não estiver lá
        last_step = steps[-1]
        if "resultado" not in last_step.description.lower() and "final" not in last_step.description.lower():
            steps.append(Step(
                step_number=len(steps) + 1,
                description="Resultado final (não esquecer a constante de integração C).",
                expression=result_str + " + K",
                expression_latex=result_latex
            ))

    return SolutionResponse(
        expression=expression,
        technique=technique_id,
        technique_name=technique_name,
        steps=steps,
        result=result_str + " + K",
        result_latex=result_latex
    )
