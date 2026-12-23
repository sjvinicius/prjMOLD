# Auditoria Técnica Completa do Repositório (prjMOLD)

**Data da Análise:** 05/11/2026  
**Ambiente Analisado:** `/home/sjvinicius/Documentos/prjmold/prjMOLD`  
**Escopo:** Next.js App Router (`prjmold/`), Integração Supabase (`supabase/`), Segurança, APIs, Componentes, Performance e Testes.

---

## 1. Sumário Executivo & Diagnóstico Geral

O **prjMOLD** é uma aplicação de e-commerce e customização de produtos em 3D (luminárias modulares formadas pela combinação de *plantas* e *bases*). O ecossistema é moderno, utilizando as versões mais recentes das principais tecnologias web (Next.js 16 App Router com Turbopack, React 19, TypeScript 5, Tailwind CSS v4 e Supabase com PostgreSQL 17).

### Veredito do Diagnóstico
A base de código possui um bom desenho conceitual de separação de responsabilidades (rotas públicas vs privadas, schema de banco dedicado `scmold`, integração com InfinitePay e hCaptcha). No entanto, **a aplicação possui impedimentos críticos que inviabilizam o fluxo fim-a-fim em produção**, incluindo:
1. **Quebra silenciosa do ciclo de pedidos**: inversão de colunas (`status` vs `statusorder`) e políticas RLS ausentes impedem que clientes vejam seus pedidos e que administradores gerenciem o fluxo.
2. **Incompatibilidade de ambiente Node.js**: o sistema padrão aponta para o Node 18, enquanto o Next.js 16 exige Node >= 20.9.0 (embora o Node v22 esteja instalado via NVM no usuário).
3. **Bloqueio de API por CSP**: o autopreenchimento de CEP via ViaCEP é bloqueado pelas diretivas de Content Security Policy (`connect-src`).
4. **Falhas no ESLint**: 8 erros e 5 avisos impedem a aprovação de rotinas de CI/CD.
5. **Divergência financeira**: o frete exibido no frontend é R$ 25,00, enquanto a API cobra R$ 0,99.
6. **Ausência total de suíte de testes**: não há testes unitários, de integração ou E2E configurados.

---

## 2. Análise Técnica Detalhada

### 2.1. Arquitetura Next.js
* **Framework:** Next.js `16.3.4` (App Router) com React `19.2.4` e compilação via **Turbopack**.
* **Nova convenção de Proxy (`proxy.tsx`):**
  * O Next.js 16 introduziu formalmente a convenção de `proxy.ts/tsx` em substituição ao `middleware.ts`. O projeto já utiliza `proxy.tsx`, reconhecido como `ƒ Proxy (Middleware)`.
  * **Problema:** O proxy faz redirecionamento HTTP forçado (`307`) para `/not-found` em rotas não catalogadas, o que altera a URL do usuário e prejudica indexação de busca (deveria permitir que o roteador trate `404` nativamente).
  * **Problema:** A validação de token no cookie Supabase usa `cookie.name.endsWith("-auth-token")`. Tokens que excedem o tamanho máximo de cookie são particionados pelo Supabase SSR como `.0`, `.1`, o que causará falhas de leitura em usuários com tokens maiores.
* **Desotimização Global de Renderização Estática:**
  * O componente `Header` (`components/Header.tsx`) é importado no `RootLayout` (`app/layout.tsx`) e executa `await createClient()` e `await cookies()`.
  * No App Router, acessar `cookies()` no layout raiz **desativa a geração estática (SSG/ISR) para todas as páginas da aplicação**, transformando páginas puramente informativas (`/`, `/about`, `/products`) em páginas dinâmicas renderizadas no servidor a cada requisição.
* **Invalidação de Estrutura HTML:**
  * Em `app/layout.tsx`, `<Analytics />` e `<SpeedInsights />` estão renderizados fora da tag `<html>` (`<> <html>...</html> <Analytics /><SpeedInsights /> </>`), gerando marcação HTML sintaticamente inválida no navegador.
* **Navegação SPA Quebrada na Home:**
  * Em `app/page.tsx`, botões de ação usam `<a href="/products">` e `<a href="/about">` ao invés de `<Link>`, causando recarregamentos completos de página (*full page reload*).

---

### 2.2. Componentes e Organização das Páginas
* **Estrutura de Diretórios:**
  * Páginas divididas entre grupos de rota: `(public)` (`about`, `products`, `signin`) e `(private)` (`checkout`, `orders`, `manage/orders`).
  * Componentes divididos entre blocos de negócio (`components/`) e componentes base reutilizáveis (`components/ui/`).
* **Erros de Compilador React 19 (ESLint React Compiler):**
  * `components/AdminOrdersClient.tsx`: chamada síncrona de `setState` em `useEffect` (`loadOrders()`).
  * `components/ui/HeaderContent.tsx`: atualizações de estado `setPulse(true)` e `setMobileMenuOpen(false)` em efeito sem debounce ou controle declarativo.
  * `context/CartContext.tsx`: `setItems(JSON.parse(stored))` dentro de `useEffect` de montagem inicial.
  * `components/LoginForm.tsx`: passagem de referência `ref` lida durante renderização (`passing a ref to a function may read its value during render`).
  * `app/(public)/about/page.tsx`: aspas duplas sem escape (`&quot;`) em blocos de texto JSX.
* **Código Morto / Órfão:**
  * `components/PaymentSelector.tsx` e `components/CardPreview.tsx`: código antigo de captura de cartão de crédito não utilizado em nenhuma rota do projeto.
  * `data/products.ts`: massa de mock estática não utilizada (produtos vêm do banco Supabase).
* **Risco de Quebra em Tempo de Execução (Crash):**
  * Em `hooks/useCircularIndex.ts`, assume-se que o array nunca é vazio (`items.length > 0`). Caso a consulta ao Supabase retorne vazia (`[]`), `plant.current` e `base.current` tornam-se `undefined`, resultando em `TypeError: Cannot read properties of undefined (reading 'image')` em `ProductConfigurator.tsx`.
* **Vazamento de Animação e Acessibilidade:**
  * `components/CursorLight.tsx`: o laço `requestAnimationFrame` não armazena o identificador e nunca executa `cancelAnimationFrame` no cleanup do efeito. Além disso, adiciona ouvintes de evento `mouseenter/mouseleave` que não alcançam elementos renderizados posteriormente na navegação SPA.
  * Em `globals.css`: a regra `*:focus { outline: none !important; box-shadow: none !important; }` remove totalmente os indicadores de foco, violando diretrizes de acessibilidade (WCAG 2.1).

---

### 2.3. Integração com Supabase
* **Arquitetura de Conexão:**
  * `utils/supabase/client.ts`: Cliente de navegador via `@supabase/ssr` (`createBrowserClient`).
  * `utils/supabase/server.ts`: Cliente de servidor via `@supabase/ssr` (`createServerClient`) com suporte a cookies assíncronos.
  * `utils/supabase/service.ts`: Cliente administrativo via `@supabase/supabase-js`. Exportado incorretamente como uma constante (`export const createClient = createSupabaseClient(...)`), enquanto nos outros arquivos é uma função construtora.
* **Schema Dedicado:**
  * O projeto utiliza o schema `scmold` com tabelas `product`, `detailproduct`, `order`, `order_item` e `order_status_history`.
* **FALHA GRAVE 1: Ausência de RLS UPDATE para Pedidos:**
  * A migração `20260917134310_remote_schema.sql` define políticas de `INSERT` e `SELECT` para `authenticated` na tabela `scmold.order`. **Não existe política de `UPDATE` para usuários autenticados**.
  * Em `app/api/payment/infinitepay/route.ts`, quando ocorrem falhas, o código tenta executar `supabase.from("order").update({ status: "E" })`. Como o cliente está sob a sessão do usuário e não há política de UPDATE, a operação é rejeitada pelo PostgreSQL RLS (0 linhas alteradas).
* **FALHA GRAVE 2: RLS Bloqueando Painel de Pedidos dos Administradores:**
  * A rota `app/api/manage/orders/route.tsx` utiliza `createClient()` de `server.ts` (cliente com a sessão do usuário logado).
  * A política RLS de `scmold.order` é restrita a `USING (user_id = auth.uid())`.
  * Consequência: **o administrador enxerga apenas os pedidos que ele mesmo comprou**, e nunca os pedidos dos clientes da loja! Deveria utilizar `service_role` (após validação de autorização) ou possuir política RLS que avalie `app_metadata.role IN ('ADMIN', 'MANAGER')`.
* **FALHA DE SEGURANÇA: Tautologia na Política de Histórico de Pedidos:**
  * Em `supabase/migrations/20260917134310_remote_schema.sql` (linha 212):
    ```sql
    CREATE POLICY "Users can insert order status history" ON "scmold"."order_status_history"
      FOR INSERT TO "authenticated"
      WITH CHECK ((EXISTS ( SELECT 1 FROM scmold."order" o
        WHERE ((o.order_id = o.order_id) AND (o.user_id = auth.uid())))));
    ```
  * A condição `o.order_id = o.order_id` é sempre verdadeira. Se um usuário tiver qualquer pedido no banco, ele tem permissão para inserir histórico de status em pedidos de qualquer outro cliente.

---

### 2.4. Autenticação e Segurança
* **Autenticação:**
  * Feita via e-mail e senha no Supabase Auth com validação de captcha hCaptcha via Server Action (`actions/auth.ts`).
* **CSP (Content Security Policy) Bloqueando Funcionalidades:**
  * Em `next.config.ts`, o cabeçalho `Content-Security-Policy` define:
    ```
    connect-src 'self' https://*.supabase.co https://*.hcaptcha.com https://api.checkout.infinitepay.io
    ```
  * O componente `CheckoutForm.tsx` efetua `fetch("https://viacep.com.br/ws/...")` no cliente. Essa chamada é bloqueada pelo navegador por violar a diretiva `connect-src`.
* **Segurança do Webhook InfinitePay:**
  * `app/api/payment/infinitepay/webhook/route.ts` não possui validação de assinatura de cabeçalho (segredo de webhook). Embora consulte a API da InfinitePay via `payment_check` como barreira defensiva, a ausência de um token secreto no webhook expõe o endpoint a requisições forjadas que disparam consultas externas desnecessárias.

---

### 2.5. APIs e Server Actions
* **BUG CRÍTICO: Inversão de Colunas na Criação do Pedido:**
  * Em `app/api/payment/infinitepay/route.ts` (linha 258):
    ```typescript
    payment_status: "PENDING",
    status: "PENDING_PAYMENT", // <-- ERRO CRÍTICO
    ```
  * No banco de dados:
    * `status`: flag de registro ativo (`'A'` para ativo, `'E'` para inativo/cancelado).
    * `statusorder`: status do fluxo de compra (`'PENDING_PAYMENT'`, `'PREPARING'`, etc.).
  * Consequência: o pedido é gravado com `status = 'PENDING_PAYMENT'`.
  * Em seguida, `app/(private)/orders/page.tsx` busca pedidos ativos com `.eq("status", "A")`. **Os pedidos dos clientes nunca aparecem na tela "Meus Pedidos"**.
  * A rota de atualização de status pelo admin (`statusorder/route.tsx`) também busca `.eq("status", "A")` e retorna **404 ("Pedido não encontrado")**.
* **Divergência de Valores (Frete):**
  * Frontend (`CheckoutSummary.tsx`): `const shipping = items.length > 0 ? 25 : 0;` (R$ 25,00).
  * Backend (`infinitepay/route.ts`): `const SHIPPING = 0.99;` (R$ 0,99).
  * O cliente vê um valor na tela e é cobrado por outro na fatura da InfinitePay.
* **Ausência de Paginação e Tipagem Insegura:**
  * `app/api/manage/orders/route.tsx` busca todos os pedidos pagos sem limite (`limit`/`offset`/cursor), e utiliza `(order: any)` para mapeamento, violando as regras do TypeScript e ESLint.

---

### 2.6. Dependências e Scripts
* **Versão do Node.js:**
  * O sistema operacional padrão está executando Node.js `18.19.1`.
  * O Next.js 16 falha no build com: `You are using Node.js 18.19.1. For Next.js, Node.js version ">=20.9.0" is required`.
  * O ambiente local já possui o Node `v22.23.4` em `~/.nvm/versions/node/v22.23.4/bin/node`, necessitando de ajuste no PATH de execução ou arquivo `.nvmrc`.
* **Scripts no `package.json`:**
  * Presentes: `dev`, `build`, `start`, `lint`.
  * Ausentes: `test` (testes automatizados), `typecheck` (`tsc --noEmit`), `format` (Prettier).
* **Compatibilidade Zod e React:**
  * O projeto já está utilizando Zod v4 (`^4.4.3`) e React 19 (`19.2.4`). O código de validação em `utils/validations/auth.ts` faz uso do método de alto nível `z.email()`.

---

### 2.7. Performance e Gargalos
1. **Chamadas Redundantes ao Supabase no Catálogo (`N+1`):**
   * Em `repositories/productRepository.ts`, a função `getProductsByType` faz `Promise.all(data.map(async product => ({ ... image: await getStoragePublicUrl(product.imagepath) })))`.
   * Para cada produto retornado, chama-se `createClient()`, lê-se cookies e monta-se o cliente Supabase. Como `getPublicUrl` é apenas uma concatenação de strings do bucket público, toda essa sobrecarga síncrona/assíncrona é desperdiçada.
2. **Desativação de Cache nas Páginas Institucionais:**
   * Devido à leitura de sessão no `Header` do layout global, as requisições a `/` e `/about` executam uma consulta remota a `supabase.auth.getUser()`, aumentando o Time to First Byte (TTFB) de visitantes anônimos.
3. **Overhead Contínuo de CPU no Cursor:**
   * `CursorLight.tsx` dispara cálculos a cada frame sem limitação ou desativação em dispositivos sem ponteiro fino (*touch*).

---

## 3. Matriz de Problemas Encontrados

| ID | Área | Descrição do Problema | Severidade | Impacto |
| :--- | :--- | :--- | :--- | :--- |
| **P-01** | Banco / API | Inversão de `status` vs `statusorder` na criação do pedido | **Crítico** | Pedidos criados somem de "Meus Pedidos" e do painel admin |
| **P-02** | Supabase / RLS | Painel admin busca pedidos com cliente de usuário e é bloqueado por RLS | **Crítico** | Administradores não conseguem visualizar pedidos dos clientes |
| **P-03** | Segurança / CSP | ViaCEP não está no `connect-src` do Content-Security-Policy | **Alto** | Preenchimento automático de endereço quebra no checkout |
| **P-04** | Negócio / API | Divergência de valor do frete (R$ 25 no front vs R$ 0,99 na API) | **Alto** | Cobrança inconsistente e quebra de expectativa do comprador |
| **P-05** | Supabase / RLS | Tautologia `o.order_id = o.order_id` na política de status history | **Alto** | Qualquer cliente pode injetar histórico em pedidos alheios |
| **P-06** | Qualidade | 8 erros de ESLint (React 19 hooks, unescaped quotes, `any`) | **Médio** | Falha em pipelines de CI/CD e riscos de renderização |
| **P-07** | Arquitetura | `Header` dinâmico em `app/layout.tsx` forçando dynamic em todo o app | **Médio** | Perda de cache estático (SSG/ISR) e maior latência |
| **P-08** | UX / Resiliência | `useCircularIndex` sem fallback para arrays vazios (`TypeError` crash) | **Médio** | Tela de produtos quebra se banco não retornar itens |
| **P-09** | Layout / HTML | `<Analytics />` e `<SpeedInsights />` fora da tag `<html>` | **Baixo** | HTML inválido emitido pelo servidor |
| **P-10** | Limpeza | Componentes mortos (`PaymentSelector`, `CardPreview`, `data/products`) | **Baixo** | Débito técnico e confusão de manutenção |

---

## 4. Melhorias Recomendadas Priorizadas por Impacto

### Prioridade 1: Correções Críticas (Impedimentos de Negócio)
1. **Corrigir payload de inserção em `infinitepay/route.ts`:**
   * Alterar `status: "PENDING_PAYMENT"` para `status: "A"` e `statusorder: "PENDING_PAYMENT"`.
2. **Corrigir consulta administrativa em `api/manage/orders/route.tsx`:**
   * Utilizar `createServiceClient` (service role) após validar `role === 'ADMIN' || role === 'MANAGER'`, permitindo a visualização dos pedidos de todos os usuários.
3. **Liberar ViaCEP no CSP de `next.config.ts`:**
   * Adicionar `https://viacep.com.br` na diretiva `connect-src`.
4. **Alinhar valor do frete:**
   * Unificar a constante de frete entre frontend e backend (ou buscar a taxa dinamicamente via serviço/tabela).

### Prioridade 2: Segurança & Integridade de Banco
1. **Corrigir política RLS de `scmold.order_status_history`:**
   * Ajustar a cláusula para `o.order_id = order_status_history.order_id`.
2. **Criar política de `UPDATE` em `scmold.order`:**
   * Permitir que o próprio usuário ou o service role execute cancelamento de pedidos pendentes.
3. **Tratamento de Cookies no `proxy.tsx`:**
   * Utilizar a API oficial do `@supabase/ssr` para atualização e leitura segura de tokens em middleware/proxy.

### Prioridade 3: Qualidade de Código & Estabilidade
1. **Resolver erros do ESLint:**
   * Refatorar efeitos que causam renders em cascata em `AdminOrdersClient`, `HeaderContent` e `CartContext`.
   * Corrigir escape de aspas em `app/(public)/about/page.tsx`.
   * Tipar o retorno de pedidos em `api/manage/orders/route.tsx` sem uso de `any`.
2. **Blindar `useCircularIndex`:**
   * Retornar `current: items[index] ?? null` e exibir estados vazios ou *skeleton* seguros.
3. **Corrigir vazamento em `CursorLight.tsx`:**
   * Cancelar animação com `cancelAnimationFrame` e limpar event listeners no desmonte.

### Prioridade 4: Otimização & Desempenho
1. **Isolar contexto de autenticação do layout raiz:**
   * Obter usuário de forma desacoplada ou passar o estado pelo cliente sem travar o layout global em renderização dinâmica.
2. **Otimizar geração de URLs de imagens:**
   * Substituir o loop assíncrono em `productRepository.ts` por concatenação direta da URL pública base do Supabase Storage.
3. **Remover componentes e arquivos mortos:**
   * Excluir `PaymentSelector.tsx`, `CardPreview.tsx` e `data/products.ts`.

---

## 5. Plano de Desenvolvimento (Roadmap Sugerido)

```
[Fase 1: Correções de Bloqueio]
  ├── P-01: Ajuste de colunas status/statusorder na API InfinitePay
  ├── P-02: Uso de service role autenticado na listagem de pedidos admin
  ├── P-03: Inclusão do ViaCEP no connect-src do next.config.ts
  └── P-04: Alinhamento de valor de frete

[Fase 2: Conformidade & Lint]
  ├── Resolução dos 8 erros e 5 avisos do ESLint
  ├── Criação do script typecheck e validação de build em Node 22
  └── Correção da estrutura do RootLayout (Analytics dentro do body/html)

[Fase 3: Segurança do Banco & Supabase]
  ├── Correção da política RLS de status history na migration
  ├── Adição de política RLS para cancelamento de pedidos (UPDATE)
  └── Ajuste da verificação de sessão no proxy.tsx

[Fase 4: Resiliência, Performance & Limpeza]
  ├── Proteção contra arrays vazios em useCircularIndex e ProductConfigurator
  ├── Correção de cancelAnimationFrame no CursorLight
  ├── Otimização de URLs no repositório de produtos
  └── Limpeza de código morto (PaymentSelector, CardPreview, data/products)
```

---

## 6. Estratégia de Testes Recomendada

Como o repositório atualmente possui **zero testes automatizados**, recomenda-se a seguinte estratégia progressiva:

### 1. Testes Unitários & Integração (Vitest + React Testing Library)
* **Instalação:** `vitest`, `@testing-library/react`, `@testing-library/jest-dom`.
* **Foco Inicial:**
  * **Validações Zod (`utils/validations/`):** Testar casos válidos e inválidos de `checkoutSchema` (CEP com formatação, limites de string) e `loginSchema`.
  * **Hooks Customizados:** Testar `useCircularIndex` com listas de múltiplos itens, lista de 1 item e lista vazia (garantindo ausência de crashes).
  * **Cálculos de Carrinho (`CartContext`):** Testar inserção, remoção, alteração de quantidade e recálculo de subtotal.

### 2. Testes de Rota / API (Integration via Node Test Runner / Vitest)
* **Foco:**
  * `api/payment/infinitepay`: Mockar Supabase e InfinitePay; testar validação de payload, cálculo de frete, rejeição de carrinho vazio e inserção correta com `status = 'A'`.
  * `api/payment/infinitepay/webhook`: Simular payloads de transação da InfinitePay; testar rejeição de valor inferior ao total (`paid_amount < order.total`) e idempotência contra webhooks duplicados.

### 3. Testes End-to-End (Playwright)
* **Fluxos Críticos:**
  1. **Navegação & Customização:** Entrar em `/products`, alternar plantas e bases, validar atualização de preços e adicionar ao carrinho.
  2. **Autenticação:** Acessar `/signin` e validar feedback de formulário com hCaptcha.
  3. **Checkout:** Preencher formulário de checkout, verificar preenchimento automático de CEP e redirecionamento.
  4. **Painel Admin:** Acessar `/manage/orders` com usuário administrativo e verificar listagem e transição de status dos pedidos.

---

*Relatório gerado automaticamente por Antigravity em conformidade com as regras do projeto.*
