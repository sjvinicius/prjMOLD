# Plano de Implementação: Correção do Cursor Personalizado e Resolução de Inconsistências (P-01 a P-10)

## 1. Objetivo
Restaurar e estabilizar o cursor personalizado (ponto laranja #FFCD92 com halo de penumbra expansível no hover, suporte dinâmico a SPA, tratamento correto de touch/pointer e limpeza de animação via cancelAnimationFrame) e implementar as correções das inconsistências mapeadas no relatório de auditoria (P-01 a P-10), garantindo um repositório livre de erros de lint, build e tipos.

---

## 2. Diagnóstico Técnico Consolidado
- **Cursor Personalizado:**
  1. A regra de esconder o cursor nativo está fora de `@media (pointer: fine)`, causando desaparecimento do ponteiro físico em dispositivos touch/coarse ou híbridos.
  2. `z-index` insuficiente (9998/9999) gerando conflito com `.noise-overlay` e elementos de interface com z-index alto.
  3. Listeners de hover aplicados via `document.querySelectorAll("a, button")` apenas na carga inicial, falhando em elementos renderizados posteriormente na navegação SPA do Next.js.
  4. Atribuição inline de `dot.style.transform` anulando a classe CSS `.cursor-dot.hover` (scale 1.6) e falta de centralização `translate(-50%, -50%)`.
  5. Falta de `cancelAnimationFrame` e ausência de fade out no desmonte ou quando o mouse sai da janela.
- **Inconsistências de Negócio e APIs (P-01 a P-04):**
  1. `infinitepay/route.ts`: coluna `status` preenchida com `'PENDING_PAYMENT'` em vez de `'A'`, e `statusorder` ausente.
  2. `manage/orders/route.tsx`: busca de pedidos pelo cliente de usuário (filtrado por RLS) em vez de service role após checar admin.
  3. `next.config.ts`: bloqueio de CSP para o serviço ViaCEP (`connect-src`).
  4. Divergência no frete: R$ 25,00 no front vs R$ 0,99 no backend.
- **Conformidade de Código e React 19 (P-06 a P-09):**
  1. Erros do ESLint em `AdminOrdersClient`, `HeaderContent`, `CartContext`, `LoginForm` e `about/page.tsx`.
  2. `<Analytics />` e `<SpeedInsights />` fora da tag `<html>` em `app/layout.tsx`.
  3. `useCircularIndex.ts` suscetível a crash com listas vazias.

---

## 3. Arquivos Previstos

### Modificações:
1. `prjmold/components/CursorLight.tsx` (restauração completa com delegação global de eventos, opacidade suave, cancelAnimationFrame e centralização).
2. `prjmold/app/globals.css` (regras condicionais `@media (pointer: fine)`, z-index 99999, preservação de cursor nativo em touch).
3. `prjmold/app/api/payment/infinitepay/route.ts` (correção das colunas `status: "A"`, `statusorder: "PENDING_PAYMENT"` e unificação do frete).
4. `prjmold/app/api/manage/orders/route.tsx` (uso de `createServiceClient()` após checagem de role, tipagem sem `any`).
5. `prjmold/next.config.ts` (adição de `https://viacep.com.br` ao `connect-src`).
6. `prjmold/components/CheckoutSummary.tsx` (alinhamento da regra de frete).
7. `prjmold/hooks/useCircularIndex.ts` (blindagem contra array vazio).
8. `prjmold/app/layout.tsx` (inclusão de `<Analytics />` e `<SpeedInsights />` dentro de `<body>` e ajuste de posicionamento do cursor).
9. `prjmold/app/(public)/about/page.tsx` (escape de entidades HTML/aspas).
10. `prjmold/components/AdminOrdersClient.tsx` (correção de render cascades no React 19).
11. `prjmold/components/ui/HeaderContent.tsx` (ajuste do fechamento de menu mobile sem re-render indevido).
12. `prjmold/context/CartContext.tsx` (carregamento seguro de localStorage compatível com React 19).
13. `prjmold/components/LoginForm.tsx` (correção de tipos e referências HCaptcha).

---

## 4. Passos de Execução

### Passo 1: Correção e Restauração do Cursor Personalizado
- Em `prjmold/app/globals.css`:
  - Mover o `cursor: none !important;` para dentro de `@media (pointer: fine) and (hover: hover)`.
  - Em telas touch (`@media (pointer: coarse)`), garantir `cursor: auto;` em todos os seletores e `display: none;` para o cursor customizado.
  - Ajustar `.cursor-dot` para `z-index: 99999;` e `.cursor-light` para `z-index: 99998;`.
- Em `prjmold/components/CursorLight.tsx`:
  - Adicionar event delegation em `window` (`pointerover`/`pointerout` ou `mouseover`/`mouseout`) para identificar qualquer link, botão ou elemento interativo.
  - Aplicar `cancelAnimationFrame(rafId)` no retorno do `useEffect`.
  - Gerenciar opacidade (0 inicial, 1 ao mover, 0 no `mouseleave` da janela).
  - Aplicar scale suave no ponto e expansão do halo de luz no hover sem conflito de inline style.

### Passo 2: Correções Críticas de Negócio e APIs (P-01, P-02, P-03, P-04)
- Em `infinitepay/route.ts`:
  - Corrigir criação de pedido para `status: "A"` e `statusorder: "PENDING_PAYMENT"`.
  - Alinhar frete para R$ 25,00 (ou constante acordada).
- Em `manage/orders/route.tsx`:
  - Utilizar `createServiceClient()` para consultar `scmold.order` após verificar claim `ADMIN`/`MANAGER`.
  - Remover `(order: any)` e adotar interface de tipagem explícita.
- Em `next.config.ts`:
  - Inserir `https://viacep.com.br` na diretiva `connect-src`.
- Em `CheckoutSummary.tsx`:
  - Confirmar alinhamento com a constante de frete.

### Passo 3: Conformidade de Código, Layout e React 19 (P-06, P-08, P-09)
- Em `app/layout.tsx`:
  - Reposicionar `<Analytics />` e `<SpeedInsights />` para o final de `<body>` antes de `</body>`.
- Em `about/page.tsx`:
  - Substituir aspas literais por `&quot;` ou `&ldquo;` / `&rdquo;`.
- Em `hooks/useCircularIndex.ts`:
  - Tratar lista vazia retornando `current: items[index] ?? null`.
- Em `AdminOrdersClient.tsx`, `HeaderContent.tsx`, `CartContext.tsx` e `LoginForm.tsx`:
  - Corrigir os avisos/erros do compilador React 19 / ESLint.

---

## 5. Riscos e Mitigações
- **Risco:** Bloqueio de cliques caso o cursor intercepte eventos.
  - *Mitigação:* `pointer-events: none !important;` em todos os elementos do cursor customizado.
- **Risco:** Regressão no painel administrativo por uso indevido de service role.
  - *Mitigação:* Validação estrita de sessão e conferência de `role === 'ADMIN' || role === 'MANAGER'` antes de invocar `createServiceClient()`.
- **Risco:** Incompatibilidade com dispositivos touch.
  - *Mitigação:* Isolar regras no media query `(pointer: fine)` e desativar cursor customizado em touch.
- **Risco:** Alterações de banco em produção.
  - *Mitigação:* Não alterar migrations ou estrutura remota do Supabase. Manter alterações estritamente no código da aplicação.

---

## 6. Critérios de Aceite
- [ ] O cursor exibe o ponto laranja `#FFCD92` e a penumbra de luz suave seguindo o mouse.
- [ ] Ao passar o mouse sobre botões, links e inputs, o halo se expande e o ponto ganha destaque.
- [ ] O hover funciona em todas as páginas e após qualquer navegação SPA.
- [ ] O cursor customizado é desativado em dispositivos touch, mantendo o cursor nativo 100% funcional.
- [ ] `npm run lint` executa sem erros ou avisos impeditivos.
- [ ] `npx tsc --noEmit` valida tipos TypeScript sem falhas.
- [ ] Pedidos novos são gravados com `status = 'A'` e `statusorder = 'PENDING_PAYMENT'`.
- [ ] Painel administrativo lista pedidos pagos usando service role validado.
- [ ] Autopreenchimento de CEP via ViaCEP não é bloqueado por CSP.
- [ ] Estrutura do RootLayout HTML é válida (Analytics dentro do body).

---

## 7. Testes Previstos
1. **Validação Estática:**
   - Execução de `npm run lint` no diretório `prjmold/`.
   - Execução de `npx tsc --noEmit` no diretório `prjmold/`.
2. **Build de Produção:**
   - Execução de `npm run build` no diretório `prjmold/`.
3. **Testes Funcionais Manuais:**
   - Movimentação do mouse e verificação de lag/fluidez a 60fps+.
   - Hover em elementos na Home e navegação para `/products` testando hover novamente.
   - Teste de checkout com consulta de CEP.
   - Verificação do painel administrativo `/manage/orders`.
