# Ciclo de Desenvolvimento Multiagente (Development Cycle Workflow)

Este documento descreve o fluxo de trabalho obrigatório e padronizado para todas as intervenções de desenvolvimento no repositório `prjMOLD`.

---

## Visão Geral do Ciclo

O ciclo de desenvolvimento é executado de forma sequencial, com papéis especializados operando sob a orquestração do Coordenador.

```mermaid
flowchart TD
    E1["1. Recebimento da Tarefa\n(Coordenador)"] --> E2["2. Análise Técnica\n(Analista)"]
    E2 --> E3["3. Planejamento\n(Analista)"]
    E3 --> E4{"4. Validação do Plano\n(Coordenador)"}
    
    E4 -- "Reprovado" --> E3
    E4 -- "Aprovado" --> E5["5. Desenvolvimento\n(Desenvolvedor)"]
    
    E5 --> E6["6. Testes & Validação\n(Testador)"]
    
    E6 -- "Falha nos Testes" --> E8["8. Correções Necessárias\n(Desenvolvedor)"]
    E8 --> E6
    
    E6 -- "Testes Aprovados" --> E7{"7. Revisão Técnica\n(Revisor)"}
    
    E7 -- "Falha Crítica de Segurança" --> HALT["PARADA DE EMERGÊNCIA\n(Interrupção Imediata)"]
    E7 -- "Ajustes de Qualidade" --> E8
    E7 -- "Aprovado" --> E9["9. Relatório Final\n(Coordenador)"]
```

---

## As 9 Etapas do Ciclo

### Etapa 1: Recebimento da Tarefa
* **Responsável:** Coordenador (`coordinator`)
* **Ações:**
  - Inspeciona o arquivo `.agent/TASK.md` ou lê a requisição enviada pelo usuário.
  - Valida se existe apenas uma tarefa sendo tratada por ciclo.
  - Registra o início da execução e define a prioridade de resolução.
* **Artefato de Entrada:** `.agent/TASK.md` ou solicitação do usuário.
* **Artefato de Saída:** Registro de início e delegação ao Analista.

---

### Etapa 2: Análise Técnica
* **Responsável:** Analista (`analyst`)
* **Ações:**
  - Investiga os arquivos e módulos afetados dentro de `prjmold/` ou `supabase/`.
  - Mapeia dependências, fluxos de dados, componentes React e rotas de API.
  - Consulta o documento de auditoria canônico `.agent/audit/INITIAL_AUDIT.md` para correlacionar o problema com apontamentos prévios (P-01 a P-10).
  - Identifica potenciais efeitos colaterais e riscos de quebra.
* **Artefato de Saída:** Diagnóstico técnico e apontamento de riscos.

---

### Etapa 3: Planejamento
* **Responsável:** Analista (`analyst`)
* **Ações:**
  - Redige o plano de desenvolvimento em `.agent/PLAN.md`.
  - O plano deve obrigatoriamente preencher:
    1. Objetivo
    2. Diagnóstico
    3. Arquivos previstos para alteração
    4. Passos de execução sequenciais
    5. Riscos e mitigações
    6. Critérios de aceite mensuráveis
    7. Testes previstos
* **Artefato de Saída:** `.agent/PLAN.md` (e cópia em `.agent/plans/`).

---

### Etapa 4: Validação do Planejamento pelo Coordenador
* **Responsável:** Coordenador (`coordinator`)
* **Ações:**
  - Avalia se o plano atende a todas as restrições globais e de segurança.
  - Verifica se não há escopo excessivo ou proposta de alterar banco/deploy/produção sem autorização.
  - **Decisão:**
    * Se aprovado: autoriza o Desenvolvedor a iniciar a implementação.
    * Se reprovado: retorna ao Analista com os pontos a serem corrigidos no plano.

---

### Etapa 5: Desenvolvimento
* **Responsável:** Desenvolvedor (`developer`)
* **Ações:**
  - Implementa as alterações estritamente no escopo aprovado em `.agent/PLAN.md`.
  - Respeita os padrões arquiteturais (Next.js 16, React 19, Supabase, Tailwind CSS v4).
  - Trata os estados de interface (*loading*, *error*, *empty*, *success*).
  - Não faz refatorações fora do escopo nem adiciona bibliotecas não justificadas no plano.
* **Artefato de Saída:** Código-fonte implementado/modificado.

---

### Etapa 6: Testes e Validação
* **Responsável:** Testador (`tester`)
* **Ações:**
  - Executa as verificações estáticas e de compilação:
    * `npm run lint` em `prjmold/`
    * `npx tsc --noEmit` em `prjmold/`
    * `npm run build` em `prjmold/`
    * Testes automatizados existentes: `npm test`
  - Coleta as saídas e códigos de retorno dos comandos.
  - **Decisão:**
    * **Se algum teste falhar:** a execução da etapa é reprovada, e o fluxo retorna imediatamente à **Etapa 8 (Correções)** para o Desenvolvedor.
    * **Se todos os testes passarem:** encaminha as evidências para a **Etapa 7 (Revisão)**.
* **Artefato de Saída:** Logs e sumário de evidências em `.agent/logs/`.

---

### Etapa 7: Revisão Técnica
* **Responsável:** Revisor (`reviewer`)
* **Ações:**
  - Analisa o `git diff` de ponta a ponta.
  - Confere se os arquivos modificados correspondem exatamente à lista de arquivos previstos no plano.
  - Verifica conformidade com as regras de segurança (`.agents/rules/security.md`): ausência de credenciais, ausência de comandos de deploy/migrations não autorizadas e tratamento de brechas.
  - **Decisão:**
    * **Falha Crítica de Segurança:** INTERROMPE IMEDIATAMENTE A EXECUÇÃO (parada de emergência / *kill switch*). O Coordenador é notificado para suspender o fluxo e registrar bloqueio.
    * **Reprovação por Qualidade/Escopo:** Retorna à **Etapa 8 (Correções)** com a lista de pendências técnicas para o Desenvolvedor.
    * **Aprovação:** Emite parecer favorável e libera para a **Etapa 9 (Relatório Final)**.
* **Artefato de Saída:** Parecer formal de revisão (Aprovado / Reprovado / Bloqueado).

---

### Etapa 8: Correções (Se Necessárias)
* **Responsável:** Desenvolvedor (`developer`)
* **Ações:**
  - Recebe o relatório de falhas do Testador ou os apontamentos do Revisor.
  - Ajusta cirurgicamente o código para sanar os erros indicados.
  - Reencaminha a versão corrigida para nova rodada de testes na **Etapa 6**.
  - Este ciclo se repete até aprovação integral ou interrupção motivada.

---

### Etapa 9: Relatório Final
* **Responsável:** Coordenador (`coordinator`)
* **Ações:**
  - Consolida todo o histórico do ciclo em `.agent/REPORT.md`.
  - Registra:
    1. Resumo executivo da tarefa
    2. Arquivos alterados
    3. Comandos executados e resultados obtidos
    4. Evidências dos testes (lint, typecheck, build)
    5. Parecer de segurança e qualidade do revisor
    6. Falhas, limitações encontradas e próximas recomendações
  - Arquiva cópia versionada em `.agent/reports/`.
  - Atualiza o item de tarefa em `.agent/TASK.md` (marcando como concluído somente se testes e revisão passarem com sucesso).
* **Artefato de Saída:** `.agent/REPORT.md` e atualização em `.agent/TASK.md`.

---

## Relatórios ao Vivo Durante o Ciclo

Para que o usuário possa acompanhar o trabalho e ler o relatório de **cada agente em andamento** sem aguardar o encerramento da tarefa:

1. **Painel ao vivo (`.agent/STATUS.md`):**
   - Mantido pelo Coordenador e atualizado em **cada transição** entre as etapas 1–9.
   - Exibe: tarefa ativa, status geral, etapa atual, tabela com status/horário/resumo de cada agente e links diretos para os relatórios individuais, além de uma linha do tempo resumida.
2. **Relatórios individuais ativos (`.agent/reports/active/<agente>.md`):**
   - Arquivos: `coordinator.md`, `analyst.md`, `developer.md`, `tester.md` e `reviewer.md` (além do guia `README.md`).
   - Assim que um agente inicia ou conclui sua etapa, seu relatório é gravado/atualizado contendo: status, o que foi feito/analisado, arquivos lidos/alterados, evidências/comandos, riscos/bloqueios e próximo passo.
3. **Arquivamento ao final (Etapa 9):**
   - Ao concluir o ciclo, o Coordenador arquiva uma cópia dos relatórios ativos em `.agent/reports/archive/<YYYY-MM-DD>-<slug>/` junto com a versão final em `.agent/REPORT.md` e atualiza `.agent/STATUS.md` para `CONCLUÍDO` (ou `BLOQUEADO` / `PARCIAL`).
