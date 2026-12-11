# Plano de Implementação: Remoção do CursorLight Antigo e Novo Cursor Ponto Luminoso

## 1. Objetivo
Remover completamente toda a implementação e estilização antiga do componente `CursorLight` (classes, estilos globais, variáveis CSS e regra comentada de ocultação de cursor) e implementar um novo cursor personalizado que funcione de forma confiável como um ponto luminoso, expandindo suavemente sua sombra de luminosidade ao passar o mouse sobre botões e elementos interativos clicáveis.

---

## 2. Diagnóstico
1. **Estilização e lógica antigas quebradas (`CursorLight.tsx` e `globals.css`):**
   - `prjmold/app/globals.css` continha a regra global `cursor: none !important` comentada (após ocultar o cursor nativo sem garantia de renderização do cursor customizado), além das classes antigas `.cursor-light`, `.cursor-dot`, `body.cursor-active`, `.cursor-light.hover`, `.cursor-dot.hover` e a regra morta `.hero::after` baseada em `--mouse-x` / `--mouse-y` (nenhum elemento usa `.hero`).
   - `prjmold/components/CursorLight.tsx` usava `console.log("tete")`, `document.querySelector`, listeners duplicados em `window` e `document`, estilos inline de `transform` que conflitavam com `.cursor-dot.hover`, e detecção de `mouseout` suscetível a falso negativo ao transitar entre elementos filhos internos de um botão (ex.: `<svg>` ou `<span>`).
2. **Critérios para o novo cursor:**
   - Só ocultar o cursor padrão quando o dispositivo tiver ponteiro fino com suporte a hover (`@media (hover: hover) and (pointer: fine)`) e apenas enquanto o cursor personalizado estiver ativo após movimento real de mouse/caneta (nunca escondendo o cursor nativo em touch ou antes da inicialização).
   - Aparência de ponto luminoso alinhada à paleta da Mol·D (`#FFCD92` / núcleo claro com halo suave via `box-shadow`).
   - Expansão suave da sombra de luminosidade no hover de botões e links/controles interativos, separando a camada de posicionamento (`translate3d`) da camada visual (`box-shadow` e brilho).
3. **Observação adicional no arquivo de escopo (`app/layout.tsx`):**
   - Existe um caractere solto `a` na linha 61 dentro de `<body>` (proveniente de alteração local anterior), que será removido junto da troca de `<CursorLight />` pelo novo componente.

---

## 3. Arquivos Previstos
1. **Remover:** `prjmold/components/CursorLight.tsx`
2. **Criar:** `prjmold/components/LuminousCursor.tsx`
3. **Modificar:** `prjmold/app/globals.css` (remover todo CSS antigo de cursor / `.hero::after` e adicionar estilos limpos do novo ponto luminoso e ocultação segura do cursor nativo apenas com `html.luminous-cursor-active` em `@media (hover: hover) and (pointer: fine)`)
4. **Modificar:** `prjmold/app/layout.tsx` (remover import/uso de `CursorLight`, remover caractere solto `a` em `<body>` e renderizar `<LuminousCursor />`)

---

## 4. Passos de Execução
1. Remover `prjmold/components/CursorLight.tsx` e limpar toda a estilização antiga do cursor em `prjmold/app/globals.css` (bloco comentado de `cursor: none`, `.cursor-light`, `.cursor-dot`, `body.cursor-active`, `.hover` e `.hero::after`).
2. Criar `prjmold/components/LuminousCursor.tsx` com:
   - Verificação de `window.matchMedia("(hover: hover) and (pointer: fine)")`.
   - Rastreamento fluido via `pointermove` usando `requestAnimationFrame` e `translate3d(x, y, 0)` em container `fixed` com `pointer-events: none`.
   - Detecção de hover sem flicker via `(e.target as Element | null)?.closest(...)` para `button`, `a`, `[role="button"]`, `input[type="button"]`, `input[type="submit"]` e `summary` (ignorando elementos desabilitados), alternando atributo `data-hover="true"`.
   - Desativação automática em eventos `touch`, saída da janela (`mouseleave` no `documentElement`), perda de foco da janela (`blur`) e cleanup completo no unmount.
3. Adicionar em `prjmold/app/globals.css` a estilização do novo ponto luminoso (`.luminous-cursor`, `.luminous-cursor-dot`) e sua expansão de sombra luminosa no estado `[data-hover="true"]`.
4. Atualizar `prjmold/app/layout.tsx` para usar `<LuminousCursor />`.
5. Executar validações (`npm run lint`, `npx tsc --noEmit`, `npm run build` em `prjmold/`), separando eventuais erros pré-existentes em arquivos fora do escopo.
6. Registrar resultados e evidências em `.agent/REPORT.md`.

---

## 5. Riscos e Mitigações
- **Risco:** Ocultar o cursor nativo em dispositivos sem mouse ou quando o cursor customizado não está visível.
  - *Mitigação:* Classe `html.luminous-cursor-active` aplicada exclusivamente em JS após `pointermove` não-touch dentro de `@media (hover: hover) and (pointer: fine)`, e removida ao sair da janela ou em unmount.
- **Risco:** Interferência em cliques, selects ou elementos de terceiros (hCaptcha).
  - *Mitigação:* `pointer-events: none` em todo o overlay do cursor e ocultação automática ao sair do documento/entrar em iframes.
- **Risco:** Erros pré-existentes no repositório impedirem build global.
  - *Mitigação:* Verificar que os arquivos tocados não introduzam nenhum erro de lint/TS e documentar separadamente eventuais falhas pré-existentes em outros arquivos.

---

## 6. Critérios de Aceite
- [x] Nenhum resquício de `CursorLight`, `.cursor-light`, `.cursor-dot`, `body.cursor-active`, `--mouse-x`/`--mouse-y` ou `.hero::after` permanece no projeto.
- [ ] O cursor aparece como um ponto luminoso nítido seguindo o ponteiro em tempo real (pendente confirmação visual no navegador).
- [ ] Ao passar o mouse sobre botões (e links/elementos interativos), a sombra de luminosidade se expande suavemente sem perder o alinhamento (pendente confirmação visual no navegador).
- [ ] O cursor nativo não some indevidamente em touch ou antes de o cursor personalizado estar ativo (pendente confirmação em dispositivo touch/navegador).
- [x] Zero erros/avisos de ESLint e TypeScript nos arquivos alterados/criados.

---

## 7. Testes Previstos
- `cd prjmold && npm run lint`
- `cd prjmold && npx tsc --noEmit`
- `cd prjmold && npm run build`
