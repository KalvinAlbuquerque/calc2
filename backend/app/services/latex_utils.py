from sympy import latex as _sympy_latex


def to_latex(expr) -> str:
    """
    Converte expressão SymPy para LaTeX com termos em português.
    - ln_notation=True: usa \\ln em vez de \\log para logaritmo natural
    - Substitui keywords do Piecewise (inglês → português)
    """
    raw = _sympy_latex(expr, ln_notation=True)
    return (
        raw
        # Piecewise keywords: inglês → português
        .replace(r'\text{for}\:', r'\text{para}\ ')
        .replace(r'\text{for} ',  r'\text{para} ')
        .replace(r'\text{for}',   r'\text{para}')
        .replace(r'\text{otherwise}', r'\text{caso contrário}')
        # Funções inversas: \operatorname{atan} → \arctan etc.
        .replace(r'\operatorname{atan}',  r'\arctan')
        .replace(r'\operatorname{asin}',  r'\arcsin')
        .replace(r'\operatorname{acos}',  r'\arccos')
        .replace(r'\operatorname{acot}',  r'\text{arccot}')
    )
