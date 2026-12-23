# Plano de Implementação: Adequação dos Custom Agents ao Padrão Oficial do Antigravity CLI

## 1. Objetivo
Reorganizar e estruturar os agentes customizados (`coordinator`, `analyst`, `developer`, `tester` e `reviewer`) no padrão oficial de descoberta do Antigravity CLI (`.agents/agents/{nome}/agent.md`), adicionando o YAML frontmatter obrigatório com os campos `name`, `description`, `mainAgent` e `subagent`, preservando integralmente as instruções detalhadas, regras globais, workflows e arquivos de governança pré-existentes, sem alterar o código da aplicação.

---

## 2. Diagnóstico Atual
- **Causa Raiz do Não Reconhecimento no `/agents`:**
  - O comando `/agents` do Antigravity CLI realiza a descoberta de Custom Agents varrendo o padrão `.agents/agents/{nome}/agent.md` e validando o cabeçalho YAML frontmatter contendo `name`, `description`, `mainAgent` e `subagent`.
  - Os agentes estavam originalmente dispostos como arquivos planos (`.agents/agents/{nome}.md`) sem a estrutura de diretório e sem o frontmatter formal de descoberta do CLI.
- **Estrutura Atual:**
  - Os diretórios `.agents/agents/{nome}/` foram criados, porém os arquivos `agent.md` ainda carecem do YAML frontmatter com as propriedades oficiais de visibilidade e orquestração (`mainAgent` e `subagent`).
  - Os arquivos originais `.agents/agents/*.md` foram restaurados e preservados para garantir integridade e histórico.
  - As regras em `.agents/rules/` e workflows em `.agents/workflows/` encontram-se íntegras.

---

## 3. Arquivos Previstos
- **Definições Oficiais dos Agentes com Frontmatter:**
  - `.agents/agents/coordinator/agent.md` (`mainAgent: true`, `subagent: true`)
  - `.agents/agents/analyst/agent.md` (`mainAgent: false`, `subagent: true`)
  - `.agents/agents/developer/agent.md` (`mainAgent: false`, `subagent: true`)
  - `.agents/agents/tester/agent.md` (`mainAgent: false`, `subagent: true`)
  - `.agents/agents/reviewer/agent.md` (`mainAgent: false`, `subagent: true`)
- **Arquivos Originais Preservados:**
  - `.agents/agents/coordinator.md`
  - `.agents/agents/analyst.md`
  - `.agents/agents/developer.md`
  - `.agents/agents/tester.md`
  - `.agents/agents/reviewer.md`
- **Governança do Ciclo:**
  - `.agent/PLAN.md` (este documento de planejamento)
  - `.agent/REPORT.md` (relatório pós-implementação e validação)

---

## 4. Passos de Implementação
1. **Configuração do Coordenador (`coordinator/agent.md`):**
   - Inserir YAML frontmatter:
     ```yaml
     ---
     name: coordinator
     description: "Agente Coordenador para governança central, orquestração do ciclo de desenvolvimento e consolidação de relatórios no repositório prjMOLD."
     mainAgent: true
     subagent: true
     ---
     ```
   - Preservar integralmente o corpo de instruções técnicas.
2. **Configuração do Analista (`analyst/agent.md`):**
   - Inserir YAML frontmatter:
     ```yaml
     ---
     name: analyst
     description: "Agente Analista para investigação técnica da base de código, mapeamento de dependências, diagnóstico de impacto e planejamento técnico."
     mainAgent: false
     subagent: true
     ---
     ```
   - Preservar integralmente o corpo de instruções técnicas.
3. **Configuração do Desenvolvedor (`developer/agent.md`):**
   - Inserir YAML frontmatter:
     ```yaml
     ---
     name: developer
     description: "Agente Desenvolvedor para implementação técnica e cirúrgica do escopo aprovado em .agent/PLAN.md no repositório prjMOLD."
     mainAgent: false
     subagent: true
     ---
     ```
   - Preservar integralmente o corpo de instruções técnicas.
4. **Configuração do Testador (`tester/agent.md`):**
   - Inserir YAML frontmatter:
     ```yaml
     ---
     name: tester
     description: "Agente Testador para execução de verificações estáticas, linting, checagem de tipos TypeScript, compilação de build e testes automatizados no prjMOLD."
     mainAgent: false
     subagent: true
     ---
     ```
   - Preservar integralmente o corpo de instruções técnicas.
5. **Configuração do Revisor (`reviewer/agent.md`):**
   - Inserir YAML frontmatter:
     ```yaml
     ---
     name: reviewer
     description: "Agente Revisor para auditoria crítica de diff, segurança, sigilo de credenciais e conformidade com o plano técnico no repositório prjMOLD."
     mainAgent: false
     subagent: true
     ---
     ```
   - Preservar integralmente o corpo de instruções técnicas.
6. **Validação de Conformidade:**
   - Conferir sintaxe YAML e integridade dos 5 arquivos `agent.md`.
   - Conferir presença e integridade dos arquivos originais `.agents/agents/*.md`.
   - Confirmar ausência de toques em `prjmold/` e ausência de exclusões.
7. **Documentação e Relatório:**
   - Atualizar `.agent/REPORT.md`.
   - Fornecer as instruções para o usuário recarregar os agentes no Antigravity CLI.

---

## 5. Riscos e Mitigações
- **Risco:** Perda de instruções existentes nos arquivos markdown.
  - *Mitigação:* As instruções existentes são preservadas integralmente logo abaixo do bloco YAML frontmatter e os arquivos `.agents/agents/*.md` permanecem intocados.
- **Risco:** Incompatibilidade na interpretação do YAML.
  - *Mitigação:* Usar formatação YAML estrita, com aspas duplas em descrições e booleanos explícitos (`true`/`false`).
- **Risco:** Alteração acidental no aplicativo.
  - *Mitigação:* Nenhum arquivo fora de `.agents/` e `.agent/` será tocado.

---

## 6. Critérios de Aceite
- [ ] Todos os 5 agentes estruturados no formato `.agents/agents/{nome}/agent.md`.
- [ ] YAML frontmatter contendo `name`, `description`, `mainAgent` e `subagent` em todos os 5 arquivos.
- [ ] `coordinator` configurado com `mainAgent: true` e `subagent: true`.
- [ ] `analyst`, `developer`, `tester` e `reviewer` configurados com `mainAgent: false` e `subagent: true`.
- [ ] Arquivos originais `.agents/agents/*.md` preservados.
- [ ] Regras (`.agents/rules/`) e workflows (`.agents/workflows/`) preservados.
- [ ] Nenhum arquivo do aplicativo (`prjmold/`) ou credenciais modificado.
