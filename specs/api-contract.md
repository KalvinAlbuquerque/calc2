# Spec: Contrato da API

**Módulo:** `api`
**Status:** Em desenvolvimento
**Última atualização:** 2026-09-27

---

## Base URL

- Desenvolvimento: `http://localhost:8000`
- Produção: `https://calculo2-api.railway.app` (a definir)

---

## Endpoints

### GET /health
Verificação de saúde da API.

**Response:**
```json
{ "status": "ok", "version": "0.1.0" }
```

---

### POST /api/v1/integral/solve
Resolve uma integral indefinida com passos didáticos.

**Request Body:**
```json
{
  "expression": "x * exp(x)",
  "variable": "x"
}
```

| Campo        | Tipo   | Obrigatório | Descrição                          |
|--------------|--------|-------------|-------------------------------------|
| `expression` | string | sim         | Expressão matemática (sintaxe SymPy ou LaTeX) |
| `variable`   | string | não         | Variável de integração (default: `x`) |

**Response 200:**
```json
{
  "expression": "x * exp(x)",
  "technique": "integration_by_parts",
  "technique_name": "Integração por Partes",
  "steps": [
    {
      "step_number": 1,
      "description": "...",
      "expression": "...",
      "expression_latex": "..."
    }
  ],
  "result": "exp(x)*(x - 1) + C",
  "result_latex": "e^{x}(x-1) + C"
}
```

**Response 422 (expressão inválida):**
```json
{
  "error": "invalid_expression",
  "message": "Não foi possível interpretar a expressão: 'x **'",
  "detail": "..."
}
```

**Response 501 (técnica não suportada ainda):**
```json
{
  "error": "unsupported_technique",
  "message": "Esta expressão requer uma técnica ainda não implementada.",
  "technique_hint": "partial_fractions"
}
```

---

### POST /api/v1/derivative/solve
Resolve uma derivada com passos (Entrega futura).

**Request Body:**
```json
{
  "expression": "x**3 * sin(x)",
  "variable": "x",
  "order": 1
}
```

---

## Convenções

### Sintaxe de Expressões (input)
O frontend envia expressões em formato **SymPy string**:
- Potência: `x**2` (não `x^2`)
- Multiplicação explícita: `2*x` (não `2x`)
- Funções: `sin(x)`, `cos(x)`, `exp(x)`, `log(x)`, `sqrt(x)`

O frontend também aceita LaTeX do usuário e converte antes de enviar.

### LaTeX no Response
Todos os campos `expression_latex` e `result_latex` usam sintaxe KaTeX-compatível.

---

## Versionamento
- Versão atual: `v1`
- Prefixo: `/api/v1/`
- Breaking changes → novo prefixo `/api/v2/`

---

## CORS
Permitido para `http://localhost:5173` (dev) e domínio Vercel (prod).
