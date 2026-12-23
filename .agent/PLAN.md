# Plano Técnico (`.agent/PLAN.md`)

- **Tarefa:** Sistema de recuperação de senha via Resend (código OTP por e-mail, confirmação de senha e mesma política do cadastro) + protocolo de relatórios ao vivo dos agentes.
- **Data:** `2026-12-22`
- **Status do Plano:** `APROVADO PELO COORDENADOR`

---

## 1. Objetivo
1. Implementar um fluxo seguro e completo de recuperação de senha em `/forgot-password`, utilizando a API oficial da **Resend** (com variáveis de ambiente) para enviar um **código de confirmação (OTP)** por e-mail, exigindo **confirmação de nova senha** e aplicando exatamente a **mesma política de senha** do cadastro de usuários (`registerSchema`).
2. Estabelecer um mecanismo simples e imediato para o usuário **acompanhar e ler os relatórios de cada agente durante a execução das tarefas**, por meio de `.agent/STATUS.md` (painel ao vivo) e relatórios individuais em `.agent/reports/active/<agente>.md`, com arquivamento ao final de cada ciclo e formalização em `.agents/workflows/development-cycle.md`.

---

## 2. Diagnóstico
- `prjmold/components/LoginForm.tsx` possui apenas um link placeholder `<a href="#">Esqueceu a senha?</a>` (linhas 172–183).
- `prjmold/utils/validations/auth.ts` define a política de senha em `registerSchema` (mínimo 8 caracteres, 1 maiúscula, 1 minúscula, 1 caractere especial + confirmação igual).
- `prjmold/utils/supabase/service.ts` instancia o cliente `service_role` no momento do import (não deve ser alterado nem importado em tempo de módulo sem checagem de env vars).
- `prjmold/proxy.tsx` redireciona qualquer rota fora de `publicroutes`/`notpublicroutes` para `/not-found`.
- `@supabase/auth-js` instalado suporta `admin.generateLink({ type: "recovery", email })` retornando `properties.email_otp`, além de `verifyOtp({ email, token, type: "recovery" })`, `updateUser({ password })` e `signOut({ scope: "global" | "local" })`. Isso dispensa criação de tabelas, migrations ou alterações de RLS no Supabase.
- `resend` não está instalado em `package.json`; usar a REST API oficial (`https://api.resend.com/emails`) via `fetch` nativo evita novas dependências e funciona sem `npm install` offline.
- Atualmente o usuário só recebia um `.agent/REPORT.md` consolidado no final da tarefa, sem visibilidade dos relatórios individuais de cada agente em andamento.

---

## 3. Arquivos Previstos

### Parte 1 — Recuperação de senha com Resend e OTP
**Criar:**
- `prjmold/utils/supabase/admin.ts` — factory lazy `getSupabaseAdminClient()` com validação de `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` e import dinâmico de `@supabase/supabase-js`.
- `prjmold/lib/email/resend.ts` — envio server-only via `fetch` para `https://api.resend.com/emails` usando `RESEND_API_KEY` e `RESEND_FROM_EMAIL`, com timeout (`AbortSignal.timeout(10000)`), validação de OTP numérico, template HTML/texto Mol·D e logs sanitizados.
- `prjmold/actions/password-reset.ts` — Server Actions `"use server"`: `requestPasswordReset` e `confirmPasswordReset`.
- `prjmold/components/ForgotPasswordForm.tsx` — UI em 2 etapas (1: solicitar código por e-mail; 2: código OTP + nova senha + confirmar senha + reenvio com cooldown de 60s) + estado de sucesso direcionando para `/signin`.
- `prjmold/app/(public)/forgot-password/page.tsx` — página pública com `robots: { index: false, follow: false }`.
- `prjmold/.env.example` — apenas nomes canônicos das variáveis de ambiente (sem valores reais).

**Modificar:**
- `prjmold/utils/validations/auth.ts` — extrair `passwordPolicySchema`, reutilizar em `registerSchema` e adicionar `forgotPasswordSchema`, `resetPasswordSchema` e tipos inferidos.
- `prjmold/components/LoginForm.tsx` — trocar apenas `<a href="#">Esqueceu a senha?</a>` por `<Link href="/forgot-password">`.
- `prjmold/proxy.tsx` — adicionar `{ path: "/forgot-password", whenauthenticated: "redirect" }` em `publicroutes`.
- `prjmold/app/robots.ts` — adicionar `"/forgot-password"` em `disallow`.

**Não modificar (preservação estrita):**
- `prjmold/actions/auth.ts`, `prjmold/utils/supabase/service.ts`, `prjmold/next.config.ts`, `prjmold/package.json`, `supabase/migrations/*`.

### Parte 2 — Protocolo de Relatórios ao Vivo dos Agentes
**Criar/Atualizar:**
- `.agent/STATUS.md` — painel ao vivo da tarefa ativa (status geral, etapa, tabela dos agentes com links para seus relatórios e linha do tempo).
- `.agent/reports/active/README.md` — guia rápido de leitura para o usuário.
- `.agent/reports/active/{coordinator,analyst,developer,tester,reviewer}.md` — relatórios individuais atualizados ao longo do ciclo.
- `.agents/workflows/development-cycle.md` — documentar formalmente a atualização de `.agent/STATUS.md`, dos relatórios em `.agent/reports/active/` e do arquivamento em `.agent/reports/archive/<YYYY-MM-DD>-<slug>/` na Etapa 9.

---

## 4. Passos de Execução
1. Extrair `passwordPolicySchema` e criar `forgotPasswordSchema` + `resetPasswordSchema` em `prjmold/utils/validations/auth.ts`.
2. Criar `prjmold/utils/supabase/admin.ts` (lazy + import dinâmico).
3. Criar `prjmold/lib/email/resend.ts` (REST API oficial da Resend via `fetch`).
4. Criar `prjmold/actions/password-reset.ts` (`requestPasswordReset` e `confirmPasswordReset`):
   - Normalizar e-mail (`.trim().toLowerCase()`).
   - Validar via Zod `safeParse` **antes** de qualquer chamada Supabase.
   - `requestPasswordReset`: checar env vars (`RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`), aplicar cooldown best-effort em memória (60s/e-mail), chamar `generateLink({ type: "recovery", email })`, enviar `properties.email_otp` via Resend, e retornar sempre mensagem genérica anti-enumeração.
   - `confirmPasswordReset`: validar `resetPasswordSchema` antes de `verifyOtp` (para não queimar código com senha fraca), chamar `verifyOtp({ email, token: code, type: "recovery" })`, chamar `updateUser({ password })`, em erro chamar `signOut({ scope: "local" })`, e em sucesso chamar `signOut({ scope: "global" })`.
5. Criar `prjmold/components/ForgotPasswordForm.tsx` e `prjmold/app/(public)/forgot-password/page.tsx` seguindo o padrão visual de `RegisterForm.tsx`/`LoginForm.tsx` e estados de loading, erro e sucesso.
6. Atualizar link em `prjmold/components/LoginForm.tsx`, rota em `prjmold/proxy.tsx` e `disallow` em `prjmold/app/robots.ts`.
7. Criar `prjmold/.env.example` documentando apenas os nomes reais das variáveis usadas no repositório + as 2 variáveis Resend.
8. Atualizar `.agents/workflows/development-cycle.md` e criar `.agent/reports/active/README.md` documentando o protocolo de relatórios ao vivo.
9. Executar validações (`tester`), revisar diff e segurança (`reviewer`), consolidar `.agent/REPORT.md`, arquivar relatórios e atualizar `.agent/STATUS.md` (`coordinator`).

---

## 5. Riscos e Mitigações
- **Enumeração de e-mails:** sempre retornar mensagem genérica em `requestPasswordReset` independente de a conta existir ou não.
- **Spam de envio:** cooldown de 60s no cliente + throttle em memória best-effort no servidor. Em produção serverless, recomendar rate limit distribuído/WAF e validação hCaptcha server-side.
- **Vazamento de segredos ou OTP:** nunca expor chaves em `NEXT_PUBLIC_*` nem logar `RESEND_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `email_otp`, `hashed_token`, `action_link` ou senhas.
- **Build sem env vars:** import dinâmico em `utils/supabase/admin.ts` impede falha no carregamento de módulo.
- **Sessão residual pós-`verifyOtp`:** `signOut({ scope: "local" })` em falha de `updateUser` e `signOut({ scope: "global" })` em sucesso.
- **Inconsistência pré-existente `loginSchema` (`max(32)`) vs `registerSchema` (sem `max`):** documentada para revisão humana futura; não alterar `loginSchema` agora.
- **Erros pré-existentes no repositório:** `LoginForm.tsx:120` (`react-hooks/refs`), outros 3 erros de ESLint (`AdminOrdersClient.tsx`, `HeaderContent.tsx`, `CartContext.tsx`), 6 erros `tsc` em `ProductConfigurator.tsx` e falha offline de `next/font/google` (`Poppins`) no build.

---

## 6. Critérios de Aceite
- Link `"Esqueceu a senha?"` em `/signin` leva para `/forgot-password`.
- `/forgot-password` liberada em `proxy.tsx` e desindexada em `robots.ts` e `metadata.robots`.
- `passwordPolicySchema` único compartilhado por `registerSchema` e `resetPasswordSchema` (8+ chars, maiúscula, minúscula, especial + confirmação igual).
- `ForgotPasswordForm.tsx` cobre etapa 1 (e-mail), etapa 2 (OTP 6–8 dígitos + senha + confirmar senha + reenvio com cooldown), loading, erro e sucesso com link para `/signin`.
- `requestPasswordReset` e `confirmPasswordReset` validam no servidor, previnem enumeração, não queimam OTP em senha inválida e encerram sessões corretamente.
- `prjmold/.env.example` criado somente com nomes de variáveis.
- Zero alterações em `actions/auth.ts`, `utils/supabase/service.ts`, `next.config.ts`, `package.json` e `supabase/migrations/*`.
- Zero novos erros/avisos de ESLint e zero erros TypeScript nos arquivos criados/editados.
- `.agent/STATUS.md`, `.agent/reports/active/*` e `.agents/workflows/development-cycle.md` documentam e operam o protocolo de relatórios ao vivo.

---

## 7. Testes Previstos
1. `cd prjmold && npx eslint utils/validations/auth.ts utils/supabase/admin.ts lib/email/resend.ts actions/password-reset.ts components/ForgotPasswordForm.tsx components/LoginForm.tsx "app/(public)/forgot-password/page.tsx" proxy.tsx app/robots.ts`
2. `cd prjmold && npm run lint` (comparar com baseline pré-existente de 4 erros e 4 avisos)
3. `cd prjmold && npx tsc --noEmit` (confirmar 0 erros nos arquivos do escopo)
4. `cd prjmold && npm run build` (confirmar ausência de falha nos novos módulos; registrar separadamente eventual erro offline de Google Fonts `Poppins`)
5. Auditoria de segurança do `git diff` pelo `reviewer` (sem `any`, sem segredos, sem logs sensíveis, escopo exato).
