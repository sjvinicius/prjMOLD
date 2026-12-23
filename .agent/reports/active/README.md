# Como Ler os Relatórios dos Agentes Durante a Tarefa

Este diretório reúne os relatórios individuais da tarefa **em andamento** para você acompanhar cada etapa sem precisar esperar o relatório final.

## Onde acompanhar
1. **[STATUS.md](file:///home/sjvinicius/Documentos/prjmold/prjMOLD/.agent/STATUS.md)** — painel principal ao vivo (etapa atual, status de cada agente, resumo curto e linha do tempo).
2. **Relatórios individuais ativos (`.agent/reports/active/`):**
   - [coordinator.md](file:///home/sjvinicius/Documentos/prjmold/prjMOLD/.agent/reports/active/coordinator.md) — orquestração, validação do plano e consolidação final.
   - [analyst.md](file:///home/sjvinicius/Documentos/prjmold/prjMOLD/.agent/reports/active/analyst.md) — diagnóstico técnico, evidências, riscos e plano.
   - [developer.md](file:///home/sjvinicius/Documentos/prjmold/prjMOLD/.agent/reports/active/developer.md) — resumo das alterações de código implementadas.
   - [tester.md](file:///home/sjvinicius/Documentos/prjmold/prjMOLD/.agent/reports/active/tester.md) — comandos executados, exit codes e evidências de lint/typecheck/build.
   - [reviewer.md](file:///home/sjvinicius/Documentos/prjmold/prjMOLD/.agent/reports/active/reviewer.md) — auditoria de diff, segurança e conformidade com o plano.
3. **Histórico arquivado:** ao término de cada ciclo (Etapa 9), os relatórios ativos são copiados para `.agent/reports/archive/<YYYY-MM-DD>-<slug>/` e o resumo final fica em [REPORT.md](file:///home/sjvinicius/Documentos/prjmold/prjMOLD/.agent/REPORT.md).

## Dica rápida no terminal
Você pode acompanhar o painel ao vivo com:
```bash
cat .agent/STATUS.md
```
ou no editor abrindo `.agent/STATUS.md` em modo preview Markdown.
