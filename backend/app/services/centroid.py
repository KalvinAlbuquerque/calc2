"""Centroid of a plane region with uniform density."""
import sympy as sp

from app.models.applications import ApplicationRequest, CentroidResult
from app.models.schemas import Step
from app.services.applications import exact_integral, ordered, prepare_application, roots, sign
from app.services.definite_solver import parse_math, validated_integrand
from app.services.latex_utils import to_latex


def result(area, mx, my, explanation, prepared=None):
    if area.is_positive is not True:
        raise ValueError('O centroide exige uma região de área positiva.')
    cx, cy = sp.simplify(my / area), sp.simplify(mx / area)
    latex = to_latex
    explanation.append(('Dividimos cada momento pela área.', rf'(\bar x,\bar y)=\left(\frac{{M_y}}{{A}},\frac{{M_x}}{{A}}\right)=\left({latex(cx)},{latex(cy)}\right)'))
    steps = [Step(step_number=i, description=description, expression=formula, expression_latex=formula)
             for i, (description, formula) in enumerate(explanation, start=1)]
    return CentroidResult(area_latex=latex(area), x_latex=latex(cx), y_latex=latex(cy),
                          x=float(cx), y=float(cy), steps=steps, prepared=prepared)


def centroid_curves(request):
    region = ApplicationRequest(kind='area', **request.model_dump(exclude={'mode'}))
    prepared = prepare_application(region)
    x, f, a, b = validated_integrand(region.f, 'x', region.a, region.b)
    g = parse_math(region.g, x)
    cuts = ordered([a, b, *roots(f-g, x, a, b)])
    area, mx, my = (sp.S.Zero,) * 3
    latex = to_latex
    steps = [('Separamos o intervalo nos pontos onde as curvas se encontram.',
              rf'x\in {latex(sp.FiniteSet(*cuts))}')]
    for left, right in zip(cuts, cuts[1:]):
        upper, lower = (f, g) if sign(f-g, x, (left+right)/2) >= 0 else (g, f)
        height = sp.expand(upper-lower)
        bounds = rf'\int_{{{latex(left)}}}^{{{latex(right)}}}'
        for label, expression, description in (
            ('A', height, 'A área soma as alturas das fatias verticais.'),
            ('M_y', x*height, 'O momento em relação a y pondera a área pela coordenada x.'),
            ('M_x', sp.expand((upper**2-lower**2)/2), 'O momento em relação a x pondera a área pela altura média da fatia.'),
        ):
            if expression == 0:
                value = sp.S.Zero
            else:
                _, value = exact_integral(expression, x, left, right)
            steps.append((description, rf'{label}:\quad {bounds}\left({latex(expression)}\right)\,dx={latex(value)}'))
            if label == 'A':
                area += value
            elif label == 'M_y':
                my += value
            else:
                mx += value
    area, mx, my = map(sp.simplify, (area, mx, my))
    steps.append(('Somamos as contribuições de todos os trechos.',
                  rf'A={latex(area)},\qquad M_y={latex(my)},\qquad M_x={latex(mx)}'))
    return result(area, mx, my, steps, prepared)


def turn(a, b, c):
    return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])


def on_segment(a, b, p):
    return all(min(i, j) <= k <= max(i, j) for i, j, k in zip(a, b, p))


def intersects(a, b, c, d):
    u, v, w, t = turn(a, b, c), turn(a, b, d), turn(c, d, a), turn(c, d, b)
    return ((u*v < 0 and w*t < 0)
            or (u == 0 and on_segment(a, b, c)) or (v == 0 and on_segment(a, b, d))
            or (w == 0 and on_segment(c, d, a)) or (t == 0 and on_segment(c, d, b)))


def centroid_polygon(request):
    points = [tuple(sp.Rational(str(value)) for value in point) for point in request.points]
    if len(set(points)) != len(points):
        raise ValueError('Informe cada vértice uma única vez. O contorno fecha automaticamente.')
    for index, b in enumerate(points):
        a, c = points[index-1], points[(index+1) % len(points)]
        if turn(a, b, c) == 0 and sum((i-j)*(k-j) for i, j, k in zip(a, b, c)) > 0:
            raise ValueError('Lados consecutivos não podem se sobrepor.')
    edges = list(zip(points, points[1:] + points[:1]))
    for i, (a, b) in enumerate(edges):
        for j in range(i+2, len(edges)):
            if i == 0 and j == len(edges)-1:
                continue
            if intersects(a, b, *edges[j]):
                raise ValueError('O contorno cruza ou toca a si mesmo. Informe os vértices na ordem da borda.')
    crosses = [a[0]*b[1]-b[0]*a[1] for a, b in edges]
    twice_area = sum(crosses)
    orientation = sp.sign(twice_area)
    area = abs(twice_area)/2
    my = orientation*sum((a[0]+b[0])*c for (a, b), c in zip(edges, crosses))/6
    mx = orientation*sum((a[1]+b[1])*c for (a, b), c in zip(edges, crosses))/6
    return result(area, mx, my, [
        ('Multiplicamos em cruz as coordenadas dos vértices de cada lado.',
         rf'D_i=x_i y_{{i+1}}-x_{{i+1}} y_i,\qquad \sum_i D_i={to_latex(twice_area)}'),
        ('Tomamos o módulo da área orientada para obter a área geométrica.',
         rf'A=\frac{{1}}{{2}}\left|\sum_i D_i\right|={to_latex(area)}'),
        ('Calculamos os momentos com o sinal corrigido pela orientação dos vértices.',
         rf'\begin{{aligned}}M_y&=\frac{{s}}{{6}}\sum_i (x_i+x_{{i+1}})D_i={to_latex(my)}\\'
         rf'M_x&=\frac{{s}}{{6}}\sum_i (y_i+y_{{i+1}})D_i={to_latex(mx)}\\'
         rf's&=\operatorname{{sgn}}\left(\sum_i D_i\right)={to_latex(orientation)}\end{{aligned}}'),
    ])
