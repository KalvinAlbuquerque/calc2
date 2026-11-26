"""Deterministic geometry. A finite solveset certifies every partition boundary."""
import ast
import math

import sympy as sp
from sympy.calculus.util import continuous_domain

from app.models.applications import (
    ApplicationRequest, ApplicationResult, PreparedApplication, SurfaceRequest, PreparedSurface,
)
from app.models.schemas import EvaluationNode, Step
from app.services.definite_solver import parse_math, prepare_integral, validated_integrand
from app.services.latex_utils import to_latex

MAX_BOUND = 10000
MAX_PARTITIONS = 32


def constant(text):
    value = parse_math(text, sp.Symbol('x', real=True))
    if value.free_symbols or value.is_real is not True or value.is_finite is not True:
        raise ValueError('Use uma constante real finita para limites e eixo.')
    if abs(float(value)) > MAX_BOUND:
        raise ValueError('Limites e eixo devem ter módulo de até 10.000.')
    return value


def prepare_application(request: ApplicationRequest):
    a, b, k = constant(request.a), constant(request.b), constant(request.k)
    if not a < b:
        raise ValueError('Nas aplicações geométricas, o limite a deve ser menor que b.')
    f = prepare_integral(request.f, 'x', request.a, request.b)
    g = prepare_integral(request.g if request.kind in ('area', 'volume') else '0', 'x', request.a, request.b)
    # Check for floating point overflow before a graph replaces the last valid one.
    annotations = [dict(x=float(constant(mark.x)), y=float(constant(mark.y)) if mark.y else None,
                        label=mark.label or mark.x[:24]) for mark in request.annotations]
    return PreparedApplication(request=request, f=f, g=g, k=float(k), annotations=annotations)


def roots(expr, x, a, b):
    expr = sp.simplify(expr)
    if expr == 0:
        return []
    found = sp.solveset(expr, x, domain=sp.Interval(a, b))
    if found is sp.S.EmptySet:
        return []
    if not isinstance(found, sp.FiniteSet):
        raise NotImplementedError('Não foi possível certificar todas as interseções ou mudanças geométricas neste intervalo. O gráfico pode continuar sendo explorado.')
    if len(found) > MAX_PARTITIONS:
        raise NotImplementedError('Há muitas divisões geométricas. Reduza o intervalo.')
    return list(found)


def ordered(values):
    unique = list(set(values))
    return sorted(unique, key=lambda value: float(value.evalf()))


def sign(expr, x, mid):
    value = sp.simplify(expr.subs(x, mid))
    if value.is_positive: return 1
    if value.is_negative: return -1
    if value.is_zero: return 0
    raise NotImplementedError('Não foi possível determinar a ordem exata das curvas neste trecho.')


def exact_integral(expr, x, a, b):
    primitive = sp.integrate(expr, x)
    if primitive.has(sp.Integral):
        raise NotImplementedError('A integral foi montada, mas não há primitiva simbólica suportada. A visualização permanece disponível.')
    value = sp.simplify(sp.limit(primitive, x, b, dir='-') - sp.limit(primitive, x, a, dir='+'))
    if value.is_real is not True or value.is_finite is not True:
        raise NotImplementedError('Não foi possível certificar uma avaliação real finita desta integral.')
    return primitive, value


def solve_application(request: ApplicationRequest):
    prepare_application(request)
    x, f, a, b = validated_integrand(request.f, 'x', request.a, request.b)
    g = parse_math(request.g, x) if request.kind in ('area', 'volume') else sp.S.Zero
    k = constant(request.k)
    crossings = roots(f-g, x, a, b) if request.kind in ('area', 'volume') else []
    cuts = [a, b, *crossings]
    derivative = None
    conditions = ['Funções reais e contínuas no intervalo fechado; limites em ordem crescente.']
    if request.kind in ('arc', 'surface'):
        derivative = sp.diff(f, x)
        try:
            if sp.Interval(a, b).is_subset(continuous_domain(derivative, x, sp.Interval(a, b))) is not True:
                raise ValueError('O comprimento e a superfície exigem derivada contínua e finita no intervalo fechado. Ajuste os limites.')
        except NotImplementedError as exc:
            raise NotImplementedError('Não foi possível certificar a continuidade da derivada.') from exc
        conditions.append('Derivada contínua e finita no intervalo fechado (curva C¹).')
    if request.kind == 'volume' and request.axis == 'horizontal':
        for expr in (f-k, g-k, f+g-2*k):
            cuts.extend(roots(expr, x, a, b))
    if request.kind in ('volume', 'surface') and request.axis == 'vertical':
        if a < k < b:
            raise ValueError('O eixo vertical atravessa o interior do intervalo. Escolha um eixo fora dele para evitar contagem de partes sobrepostas.')
        conditions.append('Região/curva em um único lado do eixo vertical, sem sobreposição radial.')
    if request.kind == 'surface' and request.axis == 'horizontal':
        cuts.extend(roots(f-k, x, a, b))
    cuts = ordered(cuts)
    if len(cuts) > MAX_PARTITIONS:
        raise NotImplementedError('Há muitas divisões geométricas. Reduza o intervalo.')
    formulas = {
        'area': r'A=\int_a^b|f(x)-g(x)|\,dx',
        'arc': r'L=\int_a^b\sqrt{1+[f\prime(x)]^2}\,dx',
        'surface': r'S=2\pi\int_a^b r(x)\sqrt{1+[f\prime(x)]^2}\,dx',
        'volume': r'V=\pi\int_a^b(R(x)^2-r(x)^2)\,dx' if request.axis == 'horizontal' else r'V=2\pi\int_a^b|x-k|\,|f(x)-g(x)|\,dx',
    }
    method = {'area': 'Área geométrica entre curvas', 'arc': 'Comprimento de arco', 'surface': 'Área da superfície lateral', 'volume': 'Discos e arruelas' if request.axis == 'horizontal' else 'Cascas cilíndricas'}[request.kind]
    steps = []
    def step(description, latex):
        steps.append(Step(step_number=len(steps)+1, description=description, expression=latex, expression_latex=latex))
    step('Escolhemos a fórmula geométrica e verificamos suas hipóteses.', formulas[request.kind])
    if derivative is not None:
        step('Derivamos a curva para medir seu comprimento.', rf'f\prime(x)={to_latex(derivative)}')
    if request.kind in ('area', 'volume'):
        if sp.simplify(f-g) == 0:
            step('As curvas coincidem em todo o intervalo; a região tem área e volume nulos.', 'f(x)=g(x)')
        else:
            step('Resolvemos a igualdade entre as curvas no intervalo, incluindo contatos sem troca de ordem.', rf'f(x)=g(x)\quad\Longrightarrow\quad x\in {to_latex(sp.FiniteSet(*crossings))}')
    total = sp.S.Zero
    for left, right in zip(cuts, cuts[1:]):
        mid = sp.simplify((left+right)/2)
        distance = sign(f-g, x, mid)*(f-g) if request.kind in ('area', 'volume') else None
        if request.kind == 'area': integrand = distance
        elif request.kind == 'arc': integrand = sp.sqrt(1+derivative**2)
        elif request.kind == 'surface':
            offset = f-k if request.axis == 'horizontal' else x-k
            integrand = 2*sp.pi*sign(offset, x, mid)*offset*sp.sqrt(1+derivative**2)
        elif request.axis == 'vertical':
            integrand = 2*sp.pi*sign(x-k, x, mid)*(x-k)*distance
        else:
            sf, sg = sign(f-k, x, mid), sign(g-k, x, mid)
            rf, rg = sf*(f-k), sg*(g-k)
            outer, inner = (rf, rg) if sign(rf-rg, x, mid) >= 0 else (rg, rf)
            if sf*sg <= 0: inner = sp.S.Zero
            integrand = sp.pi*(outer**2-inner**2)
            step('Medimos os raios como distâncias ao eixo. Se a região atravessa o eixo, não há furo.', rf'R(x)={to_latex(outer)},\qquad r(x)={to_latex(inner)}')
        integrand = sp.simplify(integrand)
        primitive, value = exact_integral(integrand, x, left, right)
        step('Montamos a integral deste trecho, sem contar contribuições negativas ou sobrepostas.', rf'\int_{{{to_latex(left)}}}^{{{to_latex(right)}}}\left({to_latex(integrand)}\right)\,dx')
        step('Avaliamos uma primitiva nos extremos do trecho pelo Teorema Fundamental.', rf'F(x)={to_latex(primitive)},\quad F({to_latex(right)})-F({to_latex(left)})={to_latex(value)}')
        total += value
    total = sp.simplify(total)
    numeric = float(total.evalf())
    if not math.isfinite(numeric) or numeric < 0:
        raise NotImplementedError('Não foi possível certificar uma medida geométrica finita não negativa.')
    step('Somamos as medidas dos trechos.', rf'{dict(area="A", volume="V", arc="L", surface="S")[request.kind]}={to_latex(total)}')
    signed = None
    if request.kind == 'area':
        try: signed = to_latex(exact_integral(f-g, x, a, b)[1])
        except NotImplementedError: pass
    if request.kind == 'surface': conditions.append('Somente superfície lateral da curva f; tampas e segunda curva excluídas.')
    return ApplicationResult(kind=request.kind, method=method, formula_latex=formulas[request.kind], steps=steps,
        result=str(total).replace('**', '^'), result_latex=to_latex(total), numeric_value=numeric,
        partitions=[str(c).replace('**', '^') for c in cuts], intersections=[str(c).replace('**', '^') for c in ordered(crossings)],
        coincident=bool(sp.simplify(f-g) == 0) if request.kind in ('area', 'volume') else False,
        signed_value_latex=signed, conditions=conditions)


def prepare_surface(request: SurfaceRequest):
    x, y = sp.symbols('x y', real=True)
    expr = parse_math(request.expression, x, extra_symbols={'y': y})
    bounds = [[constant(request.x_min), constant(request.x_max)], [constant(request.y_min), constant(request.y_max)]]
    if any(not lo < hi or float(lo) == float(hi) for lo, hi in bounds):
        raise ValueError('Cada domínio deve ter início menor que fim e largura representável.')
    def serialize(node):
        if isinstance(node, ast.Constant): return EvaluationNode(op='number', value=str(node.value))
        if isinstance(node, ast.Name):
            return EvaluationNode(op='variable', value=node.id) if node.id in ('x', 'y') else EvaluationNode(op='number', value=str(float(sp.pi if node.id == 'pi' else sp.E)))
        if isinstance(node, ast.UnaryOp):
            child = serialize(node.operand)
            return EvaluationNode(op='neg', children=[child]) if isinstance(node.op, ast.USub) else child
        if isinstance(node, ast.BinOp):
            return EvaluationNode(op={ast.Add:'add', ast.Sub:'sub', ast.Mult:'mul', ast.Div:'div', ast.Pow:'pow'}[type(node.op)], children=[serialize(node.left), serialize(node.right)])
        return EvaluationNode(op='call', value=node.func.id, children=[serialize(node.args[0])])
    grad_x_latex = grad_y_latex = ''
    try:
        grad_x_latex = to_latex(sp.diff(expr, x))
        grad_y_latex = to_latex(sp.diff(expr, y))
    except Exception:
        pass
    return PreparedSurface(request=request, expression_latex=to_latex(expr), tree=serialize(ast.parse(request.expression.replace('^','**'), mode='eval').body), bounds=[[float(v) for v in pair] for pair in bounds], gradient_x_latex=grad_x_latex, gradient_y_latex=grad_y_latex)
