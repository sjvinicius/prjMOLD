# Relatório de Análise Técnica — Analista (`analyst`)

- **Tarefa:** Sistema de recuperação de senha via Resend (código OTP + confirmação + mesma política do cadastro) + protocolo de relatórios ao vivo dos agentes
- **Etapa:** 2 (Análise Técnica)
- **Status:** `CONCLUÍDO`
- **Data/Hora:** `2026-12-22 23:07 -03:00`

## 1. Diagnóstico Técnico e Evidências no Código

### 1.1. Autenticação Existente
- `prjmold/actions/auth.ts`: contém apenas `login(data, captchaToken)` (`signInWithPassword` + `captchaToken`) e `register(data)` (`signUp`). As novas Server Actions de recuperação ficarão isoladas em `prjmold/actions/password-reset.ts` com validação Zod obrigatória no servidor (`safeParse`).
- `prjmold/utils/validations/auth.ts`: usa Zod v4 (`z.email(...)`). Política de senha em `registerSchema`: mínimo 8 caracteres, 1 maiúscula (`/[A-Z]/`), 1 minúscula (`/[a-z]/`), 1 caractere especial (`/[^A-Za-z0-9]/`) e confirmação idêntica via `.refine`.
  - Observação pré-existente fora do escopo: `loginSchema` tem `.max(32)`, enquanto `registerSchema` não tem limite máximo. Não alterar `loginSchema` nesta tarefa; apenas documentar.
  - E-mails devem ser normalizados no servidor (`.trim().toLowerCase()`), pois os inputs só aplicam classe CSS `lowercase`.
- `prjmold/components/LoginForm.tsx`: linhas 172–183 contêm `<a href="#">Esqueceu a senha?</a>` (trocar por `<Link href="/forgot-password">`).
- `prjmold/components/RegisterForm.tsx`: define padrão visual (card escuro glassmorphism `#FFCD92`, `react-hook-form` + `zodResolver`, `Input`, `Button` com `disabled={isSubmitting}`).

### 1.2. Clientes Supabase e Segurança de Build
- `prjmold/utils/supabase/server.ts`: `@supabase/ssr` assíncrono (`cookies()`), schema `scmold`.
- `prjmold/utils/supabase/service.ts`: executa `createSupabaseClient(...)` imediatamente no import e já é usado por rotas admin. Para não alterar `service.ts` nem quebrar build sem `SUPABASE_SERVICE_ROLE_KEY`, criar `prjmold/utils/supabase/admin.ts` com factory lazy `getSupabaseAdminClient()`, checagem explícita de env vars e `await import("@supabase/supabase-js")`.
- Pacote `server-only` não está instalado em `package.json`; não adicionar. Proteger mantendo o helper exclusivamente em módulos servidor (`"use server"`).

### 1.3. Roteamento, Proxy, SEO e CSP
- `prjmold/proxy.tsx`: redireciona rotas não listadas em `publicroutes` / `notpublicroutes` para `/not-found`. Adicionar `{ path: "/forgot-password", whenauthenticated: "redirect" }` em `publicroutes`.
- `prjmold/app/robots.ts`: adicionar `"/forgot-password"` em `disallow`.
- `prjmold/next.config.ts`: **não** alterar CSP — Resend é chamado exclusivamente no servidor.

### 1.4. Viabilidade Confirmada (`@supabase/auth-js` + `supabase/config.toml`)
- `supabaseAdmin.auth.admin.generateLink({ type: "recovery", email })` retorna `properties.email_otp: string` (JSDoc oficial do SDK recomenda enviar esse OTP por provedor próprio quando não se usa `action_link`). **Zero migrations, zero novas tabelas, zero alterações de RLS.**
- Envio via Resend REST API (`POST https://api.resend.com/emails`) com `fetch` nativo e `AbortSignal.timeout(10000)`. **Zero novas dependências npm.**
- Verificação com `supabase.auth.verifyOtp({ email, token: code, type: "recovery" })`, atualização com `supabase.auth.updateUser({ password })` e logout com `supabase.auth.signOut({ scope: "global" })` (e `scope: "local"` em caso de falha do `updateUser` para não deixar sessão residual).
- `supabase/config.toml`: `otp_length = 6`, `otp_expiry = 3600`, `token_verifications = 30` (5 min/IP). Validar código como `/^\d{6,8}$/` para compatibilidade com projetos Cloud configurados com 6 ou 8 dígitos.

## 2. Correlação com `.agent/audit/INITIAL_AUDIT.md`
- Seção 2.1 (`proxy.tsx`): apenas adicionar `/forgot-password` em `publicroutes`.
- Seção 2.3 (`service.ts`): evitar risco criando `admin.ts` lazy sem modificar `service.ts`.
- Seção 2.4 (`next.config.ts`): manter CSP inalterada.
- P-06 (`LoginForm.tsx:120` `react-hooks/refs`) e P-08 (`ProductConfigurator.tsx` 6 erros `tsc`): pré-existentes, não devem ser confundidos com erros novos.

## 3. Riscos e Mitigações
1. **Enumeração de e-mails:** resposta genérica idêntica em `requestPasswordReset`.
2. **Abuso/spam de envio:** cooldown de 60s no cliente + throttle best-effort em memória no servidor (documentando necessidade de rate limit distribuído/WAF em produção).
3. **Exposição de segredos/OTP:** nunca logar chaves, `email_otp`, `hashed_token`, `action_link` ou senhas; env vars sem prefixo `NEXT_PUBLIC_`.
4. **Queima prematura do OTP:** validar `resetPasswordSchema` (incluindo política de senha e confirmação) **antes** de chamar `verifyOtp`.
5. **Sessão residual:** executar `signOut({ scope: "local" })` se `updateUser` falhar após `verifyOtp`; executar `signOut({ scope: "global" })` no sucesso.
6. **Build offline (`next/font/google` Poppins):** erro de rede pré-existente do sandbox, reportado separadamente.

## 4. Próximo Passo
- Coordenador consolidar e validar `.agent/PLAN.md` e delegar implementação ao `developer`.
