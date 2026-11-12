# Regras de Testes e Validação (Testing Rules)

Estas regras estabelecem o protocolo de qualidade, validação estática e testes no repositório `prjMOLD`.

---

## 1. Verificações Obrigatórias por Ciclo

Após qualquer intervenção em código pelo Desenvolvedor, o Testador deve obrigatoriamente executar a suíte de verificação:

### 1.1. Verificação de Linting (ESLint)
* **Comando:** `cd prjmold && npm run lint`
* **Critério:** Zero erros tolerados. Qualquer erro apontado pelo ESLint (incluindo violações do compilador React 19 ou regras do Next.js) invalida a aprovação.

### 1.2. Checagem Estática de Tipagem (TypeScript)
* **Comando:** `cd prjmold && npx tsc --noEmit`
* **Critério:** Exit code 0. Nenhuma inconsistência de tipos, propriedades inexistentes ou tipagens implícitas não resolvidas.

### 1.3. Compilação de Produção (Build)
* **Comando:** `cd prjmold && npm run build`
* **Critério:** Compilação bem-sucedida pelo Turbopack/Next.js 16 em ambiente Node.js compatível (Node >= 20.9.0). O build deve concluir sem falhas de SSR ou geração estática de rotas.

### 1.4. Testes Automatizados (Quando Existentes)
* **Comando:** `cd prjmold && npm test` (ou runner correspondente configurado)
* **Critério:** 100% de testes passando. Nenhuma regressão admitida.

---

## 2. Coleta e Registro de Evidências

### 2.1. Fidelidade dos Dados
- O Testador deve registrar o comando exato disparado, o diretório de execução, o código de retorno (*exit code*) e os trechos mais relevantes da saída do terminal.
- Não é permitido resumir saídas de erro como "falhou"; é necessário extrair o arquivo, a linha e a mensagem exata do compilador ou linter.

### 2.2. Armazenamento de Logs
- Logs extensos ou detalhados de execuções de teste devem ser arquivados em `.agent/logs/` com identificador da tarefa e data (ex.: `.agent/logs/2026-11-05-lint-build.log`).

---

## 3. Diretrizes de Tratamento de Falhas

### 3.1. Rejeição e Retorno ao Desenvolvedor
- Se qualquer um dos comandos obrigatórios falhar (exit code diferente de 0):
  1. A etapa é marcada como **REPROVADA**.
  2. As evidências detalhadas de erro são compiladas.
  3. O Coordenador é notificado para reencaminhar a demanda ao Desenvolvedor.

### 3.2. Proibição de Mascaramento
- É terminantemente proibido:
  * Alterar arquivos de teste para silenciar falhas legítimas;
  * Comentar regras no `eslint.config.mjs` para contornar avisos de código;
  * Inserir `any` ou `@ts-ignore` em código de produção para eliminar erros do compilador TypeScript;
  * Alterar o código da aplicação por conta própria durante a fase de testes (o papel do Testador é estritamente verificar e relatar).
