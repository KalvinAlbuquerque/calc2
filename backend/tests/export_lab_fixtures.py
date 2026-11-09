"""Regenerate the shared Python/TypeScript evaluation contract fixtures."""
import json
from pathlib import Path
import sympy as sp
from app.services.definite_solver import prepare_integral, parse_math

CASES = [
    ("cos(x)", "0", "pi"), ("x", "-1", "1"), ("-x**2", "-2", "2"),
    ("sin(x)", "pi", "0"), ("0", "1", "1"), ("sqrt(x)", "0", "0"),
    ("2-Abs(x-2)", "0", "4"), ("sqrt(4-(x-2)**2)", "0", "4"),
    ("exp(-x**4)", "-1", "1"), ("log(x)", "1", "E"),
    ("tan(x)+asin(x)+acos(x)+atan(x)", "0", "1/2"),
    ("(x+1)/(x+2)-pi/E", "0", "2"),
]


def generate():
    data = []
    for expression, a, b in CASES:
        try:
            prepared = prepare_integral(expression, "x", a, b)
        except Exception as exc:
            raise RuntimeError(f"Falha no caso {expression!r}, limites {a!r}, {b!r}") from exc
        x = sp.Symbol("x", real=True)
        expr = parse_math(expression, x)
        samples = []
        for i in range(9):
            position = prepared.a + (prepared.b - prepared.a) * i / 8
            samples.append({"x": position, "y": float(expr.subs(x, position).evalf())})
        data.append({"prepared": prepared.model_dump(), "samples": samples})
    return data


if __name__ == "__main__":
    path = Path(__file__).resolve().parents[2] / "frontend/tests/fixtures/lab-cases.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(generate(), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Exportados {len(CASES)} casos de contrato em {path.name}.")
