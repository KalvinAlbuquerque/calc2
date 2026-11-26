# Centroide de uma região plana

**Origem funcional:** projeto CalculoII_20262 do Aurélício. A interface de desenho e a região por funções foram adaptadas à plataforma existente.

## Experiência

- **Aplicações da integral → Centroide** oferece os modos Entre curvas e Desenhar polígono. O resultado mostra área, coordenadas de C, marcador no gráfico e passos do cálculo.
- Entre curvas, o exemplo inicial usa \(y=x\) e \(y=x^2\) em \([0,1]\). O formulário aceita funções e limites próprios e inclui um atalho para curvas que se cruzam. O gráfico permanece na última região calculada durante a edição.
- No polígono, o aluno marca os vértices em ordem com clique/toque ou digita as coordenadas. O último lado é fechado automaticamente. Há comandos de desfazer, limpar e restaurar o triângulo \((0,0),(3,0),(0,3)\).
- **A Teoria → Centroide** explica área, momentos, densidade uniforme e conexão com o centro de massa. **Tabelas** inclui a fórmula das coordenadas.

## Cálculo

- Entre curvas, o backend usa o parser e a validação de continuidade existentes. Separa os trechos nos cruzamentos certificados e identifica as curvas superior \(U\) e inferior \(L\). Integra \(U-L\), \(x(U-L)\) e \((U^2-L^2)/2\) para obter \(A\), \(M_y\) e \(M_x\), respectivamente. Divide os momentos por \(A\) para calcular \((\bar x,\bar y)\).
- Polígonos simples com 3 a 32 vértices usam a soma orientada das arestas e momentos da área. A orientação muda o sinal das somas, mas a área e as coordenadas permanecem iguais. Contornos que cruzam ou tocam a si mesmos, lados sobrepostos, vértices duplicados e regiões de área nula são rejeitados.
- Se a avaliação simbólica de uma região entre curvas não for suportada, o backend retorna a limitação e o cliente preserva a última região exibida.
