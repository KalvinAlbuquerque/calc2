"""Finite, real, continuous integrals with a verifiable FTC evaluation."""
import ast
import math

import sympy as sp
from sympy.calculus.util import continuous_domain

from app.models.schemas import DefiniteResponse, Step, PreparedIntegral, EvaluationNode
from app.services.latex_utils import to_latex


FUNCTIONS = {name: getattr(sp, name) for name in (
    "sin", "cos", "tan", "exp", "log", "sqrt", "Abs", "asin", "acos", "atan",
)}


def parse_math(text: str, variable: sp.Symbol, domain_terms=None, extra_symbols=None):
    """Parse only arithmetic and listed math calls, without evaluating Python code."""
    if len(text) > 500:
        raise ValueError("Expressão ou limite muito longo.")
    try:
        tree = ast.parse(text.replace("^", "**"), mode="eval")
        if sum(1 for _ in ast.walk(tree)) > 150:
            raise ValueError("Expressão muito complexa.")

        def visit(node):
            value = evaluate(node)
            if domain_terms is not None:
                domain_terms.append(value)
            return value

        def evaluate(node):
            if isinstance(node, ast.Constant) and type(node.value) in (int, float):
                if len(str(node.value)) > 30:
                    raise ValueError("Número muito grande.")
                return sp.Rational(str(node.value))
            if isinstance(node, ast.Name):
                names = {str(variable): variable, "pi": sp.pi, "E": sp.E, **(extra_symbols or {})}
                if node.id in names:
                    return names[node.id]
            if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.USub, ast.UAdd)):
                value = visit(node.operand)
                return -value if isinstance(node.op, ast.USub) else value
            if isinstance(node, ast.BinOp):
                left, right = visit(node.left), visit(node.right)
                if isinstance(node.op, ast.Add): return left + right
                if isinstance(node.op, ast.Sub): return left - right
                if isinstance(node.op, ast.Mult): return left * right
                if isinstance(node.op, ast.Div):
                    if domain_terms is not None:
                        domain_terms.append(1 / right)
                    return left / right
                if isinstance(node.op, ast.Pow):
                    if right.is_number and (right.is_real is not True or abs(right) > 100):
                        raise ValueError("Expoente fora do limite suportado (até 100 em módulo).")
                    return left ** right
            if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
                if node.func.id in FUNCTIONS and len(node.args) == 1 and not node.keywords:
                    return FUNCTIONS[node.func.id](visit(node.args[0]))
            raise ValueError("Use apenas a variável, números, pi, E e funções matemáticas suportadas.")

        return visit(tree.body)
    except (SyntaxError, TypeError, ZeroDivisionError, OverflowError, RecursionError) as exc:
        raise ValueError("Não foi possível interpretar a expressão ou os limites.") from exc


def validated_integrand(expression: str, variable: str, lower_bound, upper_bound):
    x = sp.Symbol(variable, real=True)
    domain_terms = []
    expr = parse_math(expression, x, domain_terms)
    a = parse_math(str(lower_bound), x)
    b = parse_math(str(upper_bound), x)
    for bound in (a, b):
        if bound.free_symbols or bound.is_real is not True or bound.is_finite is not True:
            raise ValueError("Os limites devem ser constantes reais finitas, como 0, 2 ou pi.")
    interval = sp.Interval(sp.Min(a, b), sp.Max(a, b))
    try:
        domain = interval
        # Validate the original subexpressions too: simplification must not erase
        # a hole such as x/x at zero, or log(x)-log(x) on negative inputs.
        for term in set(domain_terms):
            if term.is_real is False or term.is_finite is False:
                raise ValueError("A expressão contém um valor não real ou não finito.")
            domain = domain.intersect(continuous_domain(term, x, interval))
        contained = (interval - domain).is_empty
    except NotImplementedError as exc:
        raise NotImplementedError("Não foi possível verificar a continuidade desta função no intervalo.") from exc
    if contained is None:
        raise NotImplementedError("Não foi possível comprovar a continuidade no intervalo informado.")
    if contained is not True:
        raise ValueError("A função deve ser real e contínua em todo o intervalo fechado. Singularidades e integrais impróprias ainda não são suportadas.")
    return x, expr, a, b


def prepare_integral(expression: str, variable: str, lower_bound, upper_bound) -> PreparedIntegral:
    x, expr, a, b = validated_integrand(expression, variable, lower_bound, upper_bound)

    def serialize(node):
        if isinstance(node, ast.Constant):
            return EvaluationNode(op="number", value=str(node.value))
        if isinstance(node, ast.Name):
            if node.id == variable:
                return EvaluationNode(op="variable")
            return EvaluationNode(op="number", value=str(float(sp.pi if node.id == "pi" else sp.E)))
        if isinstance(node, ast.UnaryOp):
            child = serialize(node.operand)
            return EvaluationNode(op="neg", children=[child]) if isinstance(node.op, ast.USub) else child
        if isinstance(node, ast.BinOp):
            operators = {ast.Add: "add", ast.Sub: "sub", ast.Mult: "mul", ast.Div: "div", ast.Pow: "pow"}
            return EvaluationNode(op=operators[type(node.op)], children=[serialize(node.left), serialize(node.right)])
        return EvaluationNode(op="call", value=node.func.id, children=[serialize(node.args[0])])

    a_float, b_float = float(a.evalf()), float(b.evalf())
    if not all(math.isfinite(value) for value in (a_float, b_float)):
        raise ValueError("Limites fora do intervalo numérico suportado pelo gráfico.")
    if a != b and a_float == b_float:
        raise ValueError("Os limites são próximos demais para distingui-los no gráfico.")
    return PreparedIntegral(expression=expression, expression_latex=to_latex(expr), variable=variable,
                            lower_bound=str(a), upper_bound=str(b), a=a_float, b=b_float,
                            tree=serialize(ast.parse(expression.replace("^", "**"), mode="eval").body))


def solve_definite(expression: str, variable: str, lower_bound, upper_bound) -> DefiniteResponse:
    x, expr, a, b = validated_integrand(expression, variable, lower_bound, upper_bound)
    primitive = sp.integrate(expr, x)
    if primitive.has(sp.Integral):
        raise NotImplementedError("Não foi encontrada uma primitiva simbólica suportada para mostrar a avaliação pelos limites.")
    primitive = primitive.replace(
        lambda term: term.func == sp.log and term.args[0].is_real is not False,
        lambda term: sp.log(sp.Abs(term.args[0])),
    )

    def endpoint(bound, direction):
        value = sp.simplify(primitive.subs(x, bound))
        if value.is_finite is not True:
            value = sp.limit(primitive, x, bound, dir=direction)
        return value

    forward = bool(a <= b)
    fa = endpoint(a, "+" if forward else "-")
    fb = endpoint(b, "-" if forward else "+")
    value = sp.simplify(fb - fa)
    if value.is_real is not True or value.is_finite is not True:
        raise NotImplementedError("Não foi possível obter uma avaliação real finita por esta primitiva.")
    numeric = float(value.evalf())
    if not math.isfinite(numeric):
        raise NotImplementedError("Resultado fora do intervalo numérico suportado.")
    steps = [
        Step(step_number=1, description="Encontramos uma primitiva $F$ da função no intervalo. A constante de integração se cancela na diferença.", expression=f"F({x}) = {primitive}", expression_latex=f"F({x})={to_latex(primitive)}"),
        Step(step_number=2, description="Avaliamos a primitiva no limite superior e no limite inferior.", expression=f"F({b}) = {fb}; F({a}) = {fa}", expression_latex=f"F({to_latex(b)})={to_latex(fb)},\\qquad F({to_latex(a)})={to_latex(fa)}"),
        Step(step_number=3, description="Pelo Teorema Fundamental do Cálculo, calculamos $F(b) - F(a)$.", expression=f"({fb}) - ({fa}) = {value}", expression_latex=f"\\int_{{{to_latex(a)}}}^{{{to_latex(b)}}}{to_latex(expr)}\\,d{x}=\\left({to_latex(fb)}\\right)-\\left({to_latex(fa)}\\right)={to_latex(value)}"),
    ]
    return DefiniteResponse(expression=str(expr), variable=variable, lower_bound=str(a), upper_bound=str(b), primitive=str(primitive), primitive_latex=to_latex(primitive), steps=steps, result=str(value), result_latex=to_latex(value), numeric_value=numeric)
