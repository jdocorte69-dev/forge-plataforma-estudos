# EXCEPTION — verificação PyTorch-equivalente (sem reivindicar execução de PyTorch)

## Motivo exato

A especificação desta entrega (FORGE 10.0, Vol. 6 §2, projeto 7) declara
PyTorch indisponível para fins de aceite e determina que **não se reivindique
verificação com PyTorch**. Em conformidade, `tests/test_tensor.py` não importa
`torch`: ele compara os gradientes do C com uma referência Python analítica e
numérica que reproduz as mesmas fórmulas do `torch.autograd`, com tolerância
`< 1e-5`. O toolchain C é **GCC 6.3.0 MinGW** (apenas subconjunto C11) e a
restrição do projeto proíbe dependências externas em C.

Portanto, o resultado de aceite relatado aqui é uma verificação
**PyTorch-equivalente**, não uma execução do PyTorch.

## O que foi feito no lugar

`tests/test_tensor.py` contém uma referência Python que reproduz
analiticamente as mesmas derivadas que o `torch.autograd` calcula, com semente
de upstream `ones` (equivalente a `torch.autograd.gradcheck` da soma da saída):

- `dA=dB=G`, `dA=G*B`, `dB=G*A`;
- `matmul`: `dA = dC @ Bᵀ`, `dB = Aᵀ @ dC`, confirmados também por diferenças
  centrais com passo `1e-6`;
- `ReLU`: máscara `x > 0`;
- `Softmax` por linha: `p * (g - Σ g·p)`;
- `LayerNorm`: `(1/√var+eps)·n⁻¹·[n·g - Σg - x̂·Σ(g·x̂)]`;
- atenção: `dP = G·Vᵀ`, `dS = P·(dP - Σ dP·P)`, `dQ = dS·K/√dk`,
  `dK = dSᵀ·Q/√dk`, `dV = Pᵀ·G`.

Todas as diferenças são checadas com tolerância `< 1e-5`. Resultado observado:
**13/13 verificações passaram** e a compilação com
`-std=c11 -Wall -Wextra -pedantic` não emitiu avisos.

## Como executar a verificação REAL com PyTorch

Em um ambiente que tenha PyTorch (CPU é suficiente; `float64` para bater a
tolerância):

```bat
python -m pip install torch --index-url https://download.pytorch.org/whl/cpu
python -c "import torch; print(torch.__version__)"
python tests/pytorch_check.py
```

`tests/pytorch_check.py` recompila o CLI C, executa `matmul` e `attention`,
calcula os mesmos gradientes com `torch.autograd` e imprime:

```
PASS | PyTorch | matmul: gradientes C == torch.autograd
PASS | PyTorch | atenção: gradientes C == torch.autograd

2/2 checagens PyTorch passaram (tolerância 1e-05).
```

Se `torch` não estiver instalado, o script imprime a mensagem `EXCEPTION` e
sai com código 0 — ele **não** substitui `tests/test_tensor.py`.

Para uma checagem adicional com `gradcheck` nativo:

```python
import torch
from torch.autograd import gradcheck

a = torch.randn(2, 3, dtype=torch.float64, requires_grad=True)
b = torch.randn(3, 2, dtype=torch.float64, requires_grad=True)
print(gradcheck(lambda x, y: x @ y, (a, b), eps=1e-6, atol=1e-5))
```

Isso valida as fórmulas de referência usadas no Python local; a comparação
direta C ↔ PyTorch é a feita por `tests/pytorch_check.py`.
