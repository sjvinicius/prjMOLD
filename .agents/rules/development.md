# Regras de Desenvolvimento (Development Rules)

Estas regras orientam a codificação no repositório `prjMOLD`, garantindo consistência, manutenibilidade e adesão estrita à stack tecnológica existente.

---

## 1. Diretrizes de Stack e Arquitetura

### 1.1. Next.js 16 (App Router)
* **Convenção de Proxy:** O projeto utiliza `proxy.tsx` em vez de `middleware.ts`. Qualquer regra de interceptação ou autorização de rotas deve seguir as diretivas compatíveis com Next.js 16.
* **Preservação de Renderização Estática (SSG/ISR):**
  - Não chame `cookies()` ou `headers()` no layout raiz (`app/layout.tsx`), pois isso força dynamic rendering em toda a aplicação.
  - Mantenha componentes puramente estáticos/institucionais (`/`, `/about`) livres de chamadas de sessão síncronas no servidor.
* **Client vs Server Components:**
  - Utilize `"use client"` apenas onde for estritamente necessário (interatividade com hooks, manipuladores de evento, framer-motion, manipulação de DOM).
  - Prefira Server Components e Server Actions para busca de dados e mutações de backend.

### 1.2. React 19 e React Compiler
* **Conformidade com o React Compiler:**
  - Não chame `setState` de forma síncrona dentro de `useEffect` no corpo inicial sem condição ou evento deflagrador.
  - Não leia nem modifique valores de `ref` durante a fase de renderização do componente.
  - Evite efeitos em cascata que causem loops de re-renderização.
* **Limpeza de Efeitos:**
  - Efeitos que instanciem listeners, timers ou loops de animação (`requestAnimationFrame`) devem obrigatoriamente retornar uma função de limpeza (*cleanup*).

### 1.3. Supabase (`@supabase/ssr` e schema `scmold`)
* **Clientes Canônicos:**
  - No navegador: utilize `utils/supabase/client.ts` (`createBrowserClient`).
  - No servidor (App Router): utilize `utils/supabase/server.ts` (`createServerClient` assíncrono).
  - Operações administrativas com service role: utilize `utils/supabase/service.ts` exclusivamente em rotas protegidas no backend.
* **Schema Dedicado:**
  - Todas as tabelas de negócio residem no schema `scmold` (`product`, `detailproduct`, `order`, `order_item`, `order_status_history`). Especifique `.schema("scmold")` ou configure adequadamente a busca.
  - Respeite a semântica correta das colunas: `status` representa flag de registro ativo (`'A'`), enquanto `statusorder` representa o status de entrega do pedido (`'PENDING_PAYMENT'`, `'PREPARING'`, etc.).

### 1.4. TypeScript e Qualidade de Código
* **Tipagem Rigorosa:**
  - Proibido o uso de `any`. Defina interfaces ou types claros para payloads de API, respostas de banco e props de componentes.
  - Não utilize supressões de aviso (`@ts-ignore`, `@ts-nocheck`, `eslint-disable`) sem autorização e justificativa no plano técnico.
* **Validação de Entradas no Servidor:**
  - Valide sempre as entradas no servidor via schemas Zod (`utils/validations/`). Nunca confie apenas na validação do cliente.

---

## 2. Padrões de Interface e Experiência do Usuário (UX)

### 2.1. Estados Obrigatórios de Interface
Toda visualização que dependa de dados assíncronos deve contemplar explicitamente os 4 estados:
1. **Carregando (*Loading*):** Skeleton ou indicador visual suave.
2. **Erro (*Error*):** Mensagem clara com opção de reintento amigável.
3. **Vazio (*Empty*):** Estado visual informativo quando não houver itens ou resultados.
4. **Sucesso (*Success*):** Exibição correta e fluida dos dados.

### 2.2. Acessibilidade e Estilo
* Não remova estilos de foco essenciais para navegação por teclado (`outline`).
* Garanta textos alternativos (`alt`) em imagens e rotulagem acessível em botões de ação e ícones (`lucide-react`).
* Mantenha o design system visual baseado em Tailwind CSS v4.

---

## 3. Escopo Cirúrgico
* Modifique apenas os arquivos autorizados na lista de arquivos previstos de `.agent/PLAN.md`.
* Não altere a formatação de arquivos não relacionados à tarefa (*no mass-reformatting*).
* Mantenha código limpo, modular e sem duplicações desnecessárias.
