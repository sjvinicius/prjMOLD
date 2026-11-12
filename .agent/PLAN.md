# Plano de Implementação: Arquitetura Multiagente de Desenvolvimento

## 1. Objetivo
Implementar a arquitetura multiagente de desenvolvimento no repositório `prjMOLD`, organizando a infraestrutura de diretórios, regras globais, perfis de agentes especializados (Coordenador, Analista, Desenvolvedor, Testador e Revisor), workflow formal do ciclo de desenvolvimento e integração com as capacidades reais do Antigravity CLI, sem alterar o código da aplicação e sem excluir arquivos existentes.

---

## 2. Diagnóstico Atual
- **Documentos de Auditoria e Histórico:**
  - O arquivo `.agent/inita_audit.md` (259 linhas, ~20 KB) contém a auditoria técnica completa do repositório, porém está solto na raiz de `.agent/` e com nome discrepante de `.agent/INITIAL_AUDIT.md`.
  - Os diretórios `.agent/audit`, `.agent/tasks`, `.agent/plans`, `.agent/reports`, `.agent/logs`, `.agent/history` existem, mas estão vazios.
  - O arquivo `.agent/TASK.md` existe e define a fila de tarefas do projeto.
- **Estrutura de Agentes e Regras:**
  - Os arquivos `.agents/agents/*.md`, `.agents/rules/*.md` e `.agents/workflows/development.cycle.md` existem como arquivos vazios (0 bytes).
  - Há uma divergência de nomenclatura em `.agents/workflows/development.cycle.md` (com ponto) vs o requisito `.agents/workflows/development-cycle.md` (com hífen).
- **Regras Permanentes:**
  - `GEMINI.md` na raiz define as instruções permanentes e fluxo obrigatório: planejar -> informar -> desenvolver -> testar -> relatar. Deve ser mantido na raiz.
- **Capacidades da CLI:**
  - O ambiente Antigravity CLI possui ferramentas nativas de subagentes (`define_subagent`, `invoke_subagent`, `manage_subagents`, `send_message`), além de suporte a subagentes built-in (`self`, `research`).
  - Permite tanto orquestração dinâmica via subagentes quanto execução sequencial estruturada por papéis na mesma sessão.

---

## 3. Arquivos Previstos
- **Auditoria e Histórico:**
  - `.agent/inita_audit.md` (preservado sem exclusão)
  - `.agent/INITIAL_AUDIT.md` (cópia canônica para compatibilidade de caminho)
  - `.agent/audit/INITIAL_AUDIT.md` (consolidação dentro de `.agent/audit/`)
  - `.agent/history/history.md` (registro de histórico inicial)
- **Estrutura de Agentes (`.agents/agents/`):**
  - `.agents/agents/coordinator.md`
  - `.agents/agents/analyst.md`
  - `.agents/agents/developer.md`
  - `.agents/agents/tester.md`
  - `.agents/agents/reviewer.md`
- **Estrutura de Regras (`.agents/rules/`):**
  - `.agents/rules/global.md`
  - `.agents/rules/security.md`
  - `.agents/rules/development.md`
  - `.agents/rules/testing.md`
- **Estrutura de Workflows (`.agents/workflows/`):**
  - `.agents/workflows/development-cycle.md`
  - `.agents/workflows/development.cycle.md` (apontando/sincronizado com `development-cycle.md` para não quebrar compatibilidade)
- **Relatório e Governança:**
  - `.agent/PLAN.md` (este documento de planejamento)
  - `.agent/REPORT.md` (relatório final pós-execução e testes)

---

## 4. Passos de Implementação
1. **Consolidação de Auditoria e Histórico:**
   - Consolidar `.agent/inita_audit.md` em `.agent/audit/INITIAL_AUDIT.md` e espelhar em `.agent/INITIAL_AUDIT.md`, preservando 100% do conteúdo original.
   - Criar histórico inicial em `.agent/history/history.md`.
2. **Definição dos Agentes Especializados:**
   - Preencher `.agents/agents/coordinator.md` com as diretrizes do Coordenador.
   - Preencher `.agents/agents/analyst.md` com as diretrizes do Analista.
   - Preencher `.agents/agents/developer.md` com as diretrizes do Desenvolvedor.
   - Preencher `.agents/agents/tester.md` com as diretrizes do Testador.
   - Preencher `.agents/agents/reviewer.md` com as diretrizes do Revisor.
3. **Estabelecimento das Regras Globais:**
   - Preencher `.agents/rules/global.md` com regras de execução unitária, sequencialidade, travas de segurança e não alteração de produção.
   - Preencher `.agents/rules/security.md` com proteção de credenciais, RLS, banco, migrations e interrupção crítica.
   - Preencher `.agents/rules/development.md` com restrições e padrões de codificação (Next.js 16, React 19, Supabase, Tailwind CSS).
   - Preencher `.agents/rules/testing.md` com procedimentos de validação, lint, typecheck, build e proibição de mascaramento de erros.
4. **Documentação do Workflow:**
   - Preencher `.agents/workflows/development-cycle.md` com as 9 etapas completas do ciclo de desenvolvimento, loops de retorno ao desenvolvedor em falha de testes e parada imediata em falha crítica de segurança.
   - Atualizar `.agents/workflows/development.cycle.md` como referência idêntica/compatível.
5. **Integração e Avaliação da CLI:**
   - Documentar como os subagentes nativos do Antigravity CLI (`define_subagent`, `invoke_subagent`) e a execução sequencial orientada a papéis interagem com os arquivos criados.
   - Identificar limitações da CLI (escopo de sessão, permissões de sandbox, ciclo de vida de ferramentas).
6. **Testes e Verificação:**
   - Verificar estrutura de pastas e arquivos criados.
   - Validar integridade dos arquivos de auditoria e ausência de deleções.
   - Validar formatação markdown e links.
   - Testar comandos de lint e integridade do projeto (`prjmold`).
7. **Relatório:**
   - Gerar `.agent/REPORT.md`.

---

## 5. Riscos e Mitigações
- **Risco:** Perda ou corrupção de conteúdo do `inita_audit.md`.
  - **Mitigação:** Manter o arquivo original intacto e realizar cópia fiel para `.agent/audit/INITIAL_AUDIT.md`.
- **Risco:** Modificação acidental de código do aplicativo (`prjmold/`).
  - **Mitigação:** Restrição estrita de escopo; nenhum arquivo dentro de `prjmold/` (exceto leitura de package.json ou lint) será alterado.
- **Risco:** Inconsistência de caminhos de workflow (`development.cycle.md` vs `development-cycle.md`).
  - **Mitigação:** Criar o arquivo oficial `development-cycle.md` e manter `development.cycle.md` sincronizado sem deletar.
- **Risco:** Invenção de recursos não suportados pelo Antigravity CLI.
  - **Mitigação:** Mapeamento explícito das ferramentas reais suportadas (`define_subagent`, `invoke_subagent`, `manage_subagents`, `send_message`) e suporte a fallback de papéis sequenciais na sessão.

---

## 6. Critérios de Aceite
- [x] Toda a árvore `.agents/` e `.agent/` criada e devidamente populada conforme especificação.
- [x] Documentos de auditoria e histórico preservados e consolidados em `.agent/audit/` e `.agent/history/`.
- [x] Nenhum arquivo excluído.
- [x] Todos os 5 agentes com instruções detalhadas e responsabilidades bem delineadas.
- [x] Todas as regras globais, segurança, desenvolvimento e testes formalizadas.
- [x] Workflow completo de 9 etapas com tratamento de falhas e paradas críticas em `development-cycle.md`.
- [x] Avaliação de integração com a CLI do Antigravity e documentação de limitações.
- [x] `GEMINI.md` mantido na raiz.
- [x] Nenhum arquivo do app ou configurações globais alterados.
- [x] Relatório `.agent/REPORT.md` gerado.

---

## 7. Testes Previstos
- Validação de arquivos e diretórios via comandos shell (`find .agents .agent`).
- Verificação de não-destruição de arquivos via `git status`.
- Verificação de sintaxe e ausência de arquivos vazios.
- Verificação de execução de lint em `prjmold/` para registrar baseline do projeto sem modificar código.
