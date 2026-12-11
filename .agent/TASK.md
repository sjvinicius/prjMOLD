# Fila de tarefas do agente prjmold

Adicione tarefas abaixo como itens `- [ ]`. O agente executará no máximo uma tarefa pendente por dia.

## Tarefas solicitadas
- [x] Correção do cursor personalizado (ponto laranja e halo de luz expansível) e resolução das inconsistências técnicas da auditoria (P-01 a P-10)
- [ ] Implementar sistema simples de cadastro e autenticação para clientes (E-mail/Senha e Google OAuth) no Mol·D

## Regras
- A primeira tarefa pendente tem prioridade.
- O agente deve marcar uma tarefa como concluída somente se implementação e testes terminarem com sucesso.
- Se a tarefa exigir mudanças protegidas (banco/RLS, autenticação, pagamentos, hCaptcha, segredos ou produção), deve deixá-la pendente e explicar o bloqueio no relatório.
