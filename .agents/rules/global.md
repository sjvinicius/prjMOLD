# Regras Globais do Projeto (Global Rules)

Estas regras regem todas as operações dos agentes no repositório `prjMOLD` e têm precedência permanente sobre preferências individuais de implementação.

---

## 1. Princípios Fundamentais

### 1.1. Uma Tarefa por Execução
- Cada ciclo de desenvolvimento deve abordar estritamente **uma única tarefa principal**.
- Não é permitido acumular tarefas, agrupar correções não relacionadas ou abrir múltiplos fluxos de desenvolvimento simultâneos na mesma sessão.

### 1.2. Desenvolvimento Sequencial e Ordenado
- O desenvolvimento deve seguir estritamente o pipeline de estágios:
  1. Análise
  2. Planejamento
  3. Validação pelo Coordenador
  4. Desenvolvimento
  5. Testes
  6. Revisão Técnica
  7. Relatório Final
- É terminantemente proibido pular etapas ou iniciar desenvolvimento antes da validação do planejamento.

### 1.3. Planejamento Obrigatório Antes de Implementar
- Nenhuma linha de código de produção deve ser alterada sem a existência prévia de `.agent/PLAN.md`.
- O plano deve conter diagnóstico, arquivos previstos, riscos, critérios de aceite e testes planejados.

### 1.4. Testes Obrigatórios Após Implementar
- Toda implementação deve ser submetida aos testes e verificações estáticas existentes (`lint`, checagem TypeScript, `build` e testes automatizados pertinentes).
- Não é admitido declarar sucesso sem a execução real dos testes e a coleta de suas evidências.

### 1.5. Revisão Obrigatória Antes de Concluir
- Todo diff gerado deve ser analisado tecnicamente quanto à aderência ao plano, ausência de efeitos colaterais e segurança.
- O parecer do Revisor é pré-requisito mandatório para a finalização da tarefa.

### 1.6. Registro Fiel de Todas as Etapas
- Todas as decisões, planos, falhas encontradas e resultados devem ser formalmente registrados nos diretórios correspondentes em `.agent/` (`plans/`, `logs/`, `reports/`, `history/`).
- O relatório executivo final `.agent/REPORT.md` é obrigatório em todas as execuções.

---

## 2. Restrições Estritas de Ambiente e Segurança

### 2.1. Nenhuma Alteração em Produção
- É proibido realizar qualquer ação de deploy, publicação, liberação de release, configuração de DNS ou alteração de serviços remotos em produção.

### 2.2. Nenhum Acesso a Credenciais ou Arquivos Sensíveis
- É proibido ler, exibir, imprimir em logs, copiar ou transmitir dados de arquivos `.env`, `.env.local`, chaves de API, senhas, tokens de autenticação ou certificados privados.

### 2.3. Nenhuma Migration ou Mudança Estrutural sem Autorização
- É terminantemente proibido executar migrations de banco de dados, alterar políticas de RLS, modificar o schema Supabase ou intervir em provedores de pagamento (ex.: InfinitePay) sem autorização humana formal prévia.
- Se uma tarefa demandar tais intervenções, o agente deve interromper o avanço, registrar o estado de **BLOQUEADO POR POLÍTICA DE SEGURANÇA** e detalhar os passos necessários para validação humana.

### 2.4. Integridade do Histórico e do Repositório
- Não executar `git reset --hard`, `git clean -fd`, force push ou comandos que reescrevam o histórico do git.
- Não fazer commit ou push sem solicitação explícita do usuário; manter o trabalho isolado no ambiente local para revisão humana.
