# Regras de Segurança (Security Rules)

Estas regras estabelecem as diretivas inegociáveis de segurança para todo o ciclo de desenvolvimento no repositório `prjMOLD`.

---

## 1. Proteção de Credenciais e Informações Sensíveis

### 1.1. Arquivos Proibidos para Exposição
- Arquivos `.env`, `.env.local`, `.env.production` e correlatos são protegidos por sigilo estrito.
- Nenhum agente deve inspecionar, exibir em tela, exportar para logs, concatenar em commits ou transmitir para contextos externos os valores atribuídos a chaves e variáveis sensíveis.
- Sempre que for necessário referenciar uma variável de ambiente, utilize apenas seu nome canônico documentado (ex.: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `INFINITEPAY_API_KEY`).

### 1.2. Sanitização de Logs e Mensagens
- Todo comando que imprimir variáveis de ambiente ou payloads contendo chaves, senhas, tokens JWT ou hashes deve ser evitado ou sanitizado.
- É proibido registrar tokens de clientes ou cookies de autenticação nos arquivos de log em `.agent/logs/`.

---

## 2. Governança de Banco de Dados, Supabase e RLS

### 2.1. Bloqueio de Migrations Automáticas
- Nenhuma migration de banco de dados (arquivos em `supabase/migrations/`) pode ser aplicada ou alterada remotamente sem solicitação explícita e aprovação humana confirmada.
- Não execute comandos como `supabase db push`, `supabase migration up` ou execuções diretas de DDL em bancos remotos.

### 2.2. Políticas de Row Level Security (RLS)
- O schema `scmold` depende estritamente de RLS ativado para isolar os dados dos clientes.
- Qualquer alteração em políticas de `SELECT`, `INSERT`, `UPDATE` ou `DELETE` requer revisão de segurança minuciosa contra tautologias (como `o.order_id = o.order_id` apontado no relatório de auditoria) e permissões excessivas.
- Operações administrativas que necessitarem de bypass de RLS devem obrigatoriamente utilizar `service_role` no backend e apenas após autenticação e validação estrita da claim `role === 'ADMIN' || role === 'MANAGER'`.

---

## 3. Integrações Críticas (Pagamentos, Captcha e APIs)

### 3.1. InfinitePay e Transações Financeiras
- Nenhuma modificação no fluxo de cálculo de valores, moedas, taxas de frete ou status de transação em `app/api/payment/infinitepay` pode ser executada sem testes defensivos.
- Em webhooks de pagamento, deve-se sempre prever validação defensiva do payload e verificação contra chamadas forjadas ou reentrantes.

### 3.2. hCaptcha e Autenticação
- O fluxo de validação do token hCaptcha no servidor (`actions/auth.ts`) não deve ser desativado ou burlado.
- Cookies de sessão do Supabase devem ser lidos e gravados estritamente via métodos seguros do `@supabase/ssr`.

### 3.3. Content Security Policy (CSP)
- As diretivas de CSP configuradas em `next.config.ts` devem garantir o princípio do menor privilégio (`least privilege`).
- Ao liberar origens externas necessárias (como `https://viacep.com.br`), limitar estritamente às diretivas pertinentes (ex.: `connect-src`).

---

## 4. Protocolo de Interrupção de Emergência (Kill Switch)

Se em qualquer etapa do fluxo for detectada uma das seguintes condições:
1. Tentativa de exposição de credenciais ou segredos;
2. Brecha que permita escalonamento de privilégios ou vazamento de dados de outros usuários;
3. Execução de comandos destrutivos no sistema de arquivos ou no banco;
4. Vulnerabilidade crítica introduzida no código;

**O AGENTE DEVE:**
1. Interromper imediatamente qualquer execução subsequente;
2. Reverter modificações não salvas que apresentem risco iminente;
3. Registrar o status **BLOQUEIO DE SEGURANÇA** no relatório `.agent/REPORT.md`;
4. Emitir aviso explícito ao usuário explicando a vulnerabilidade detectada e aguardar intervenção humana.
