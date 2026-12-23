# Instruções permanentes do projeto prjmold

## Contexto e postura
- Este é um projeto existente. Antes de propor ou implementar algo, investigue a arquitetura, os padrões, os componentes e as convenções já adotados.
- Stack conhecida: Next.js (App Router), React, TypeScript/JavaScript, Tailwind CSS e Supabase. Confirme as versões e a estrutura reais em `package.json`, lockfile e código; não presuma que a documentação de outra versão se aplica.
- Preserve a arquitetura e o comportamento existentes. Prefira mudanças pequenas, localizadas e compatíveis. Não faça refatorações amplas para resolver uma tarefa pequena.
- Não invente scripts, comandos, tabelas, colunas, variáveis de ambiente ou APIs. Descubra o que existe primeiro.

## Fluxo obrigatório: planejar -> informar -> desenvolver -> testar -> relatar
1. Planejamento: examine o pedido, o código relacionado, dependências, riscos e critérios de aceite. Não edite arquivos durante a fase de planejamento.
2. Informe o plano em `.agent/PLAN.md`: objetivo, diagnóstico, arquivos previstos, passos, riscos, critérios de aceite e testes previstos.
3. Desenvolvimento: implemente somente o escopo aprovado pelo próprio plano, sem ampliar a tarefa. Preserve compatibilidade e estilo local.
4. Testes: execute os scripts existentes e pertinentes. No mínimo, tente lint, verificação TypeScript, testes automatizados e build quando esses scripts existirem. Não afirme que um teste passou sem executá-lo.
5. Relatório: escreva `.agent/REPORT.md` com resumo, arquivos alterados, comandos executados, resultados, falhas, limitações e pendências.

## Modo híbrido
- Prioridade 1: execute a primeira tarefa pendente explicitamente registrada em `.agent/TASK.md`.
- Se não houver tarefa pendente, faça uma inspeção limitada e escolha no máximo UMA melhoria de baixo risco, sustentada por evidência concreta no código (bug reproduzível, validação ausente claramente necessária, erro de tipagem/lint ou problema de manutenção localizado).
- Não crie funcionalidades apenas por preferência estética. Se não houver melhoria segura e justificável, não altere código: registre `NO_ACTION` e recomende próximos passos.
- Nunca execute mais de uma tarefa principal por sessão.

## Restrições de segurança e escopo
- Nunca faça deploy, publicação, push, release, alteração de DNS ou operação em produção.
- Nunca execute `sudo`, altere configurações do sistema, apague diretórios fora do worktree, faça `git reset --hard`, `git clean -fd`, force push ou reescreva histórico.
- Não leia, imprima, copie, transmita ou inclua em logs valores de `.env`, `.env.local`, chaves, tokens, credenciais ou arquivos privados. Use apenas nomes de variáveis documentados em `.env.example`, se existir.
- Não altere migrations, políticas RLS, estrutura/banco Supabase, autenticação, autorização, cookies de sessão, pagamentos/InfinitePay, hCaptcha, segredos ou integrações externas sem tarefa explícita e aprovação humana. Se uma tarefa exigir isso, pare e registre como bloqueada; não tente contornar.
- Não instale dependências novas sem justificar no plano. Não atualize versões em massa. Não execute scripts de banco ou chamadas que alterem serviços remotos.
- Não modifique testes para mascarar falhas. Se um teste existente estiver quebrado antes da alteração, documente isso separadamente.
- Não faça commit nem push. O resultado deve permanecer na branch isolada do agente para revisão humana.

## Critérios de qualidade
- Siga os padrões existentes de nomes, organização, tratamento de erros, acessibilidade e responsividade.
- Valide entradas no servidor quando aplicável; nunca confie apenas na validação do cliente.
- Evite `any`, duplicação, dependências desnecessárias e supressões de erros sem justificativa.
- Considere estados de carregamento, erro, vazio e sucesso nas interfaces afetadas.
- Não declare sucesso se build/testes falharem ou se não puderem ser executados.
