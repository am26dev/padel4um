---
name: secure-code-guardian
description: Analisa o código do projeto em busca de falhas de segurança comuns (como OWASP Top 10, segredos expostos e injeções) e aplica correções estruturadas.
license: MIT
compatibility: opencode
metadata:
  audience: developers
  workflow: security-audit
---

## Quando me usar

Este guia de segurança deve ser ativado sempre que o usuário solicitar:
- Revisões de código (code reviews) em arquivos novos ou modificados.
- Escrita de novas APIs, rotas ou manipulação de dados de entrada de usuários.
- Consultas a bancos de dados ou integrações de serviços externos.
- Adição ou atualização de pacotes e dependências.
- Criação de arquivos de configuração como Dockerfiles, ambientes de CI/CD ou IaC (Infraestrutura como Código).

## Diretrizes de Segurança Obrigatórias

O agente deve avaliar o código e as alterações propostas com base nos seguintes pilares de segurança defensiva:

### 1. Prevenção contra Injeção de Código e SQL (CWE-89)
- **Regra**: Nunca concatenar entradas de usuários diretamente em consultas de bancos de dados ou comandos de sistema.
- **Ação**: Exigir o uso de consultas parametrizadas (Prepared Statements) ou abstrações seguras de ORM/Query Builders.
- *Inseguro*: `db.query("SELECT * FROM users WHERE email = '" + input + "'")`
- *Seguro*: `db.query("SELECT * FROM users WHERE email = ?", [input])`

### 2. Prevenção de Vazamento de Credenciais e Segredos (CWE-798)
- **Regra**: Chaves de API, senhas, tokens de autenticação ou chaves privadas nunca devem residir diretamente no código-fonte (hardcoded).
- **Ação**: Monitorar arquivos de configuração e código em busca de strings que pareçam chaves de acesso. Recomendar a utilização de variáveis de ambiente (`.env`, `process.env`) e assegurar que arquivos sensíveis estejam incluídos no `.gitignore`.

### 3. Validação de Entrada e Prevenção de XSS (CWE-79)
- **Regra**: Todos os dados recebidos externamente de clientes ou APIs de terceiros devem ser tratados como inseguros até que sejam validados.
- **Ação**: Validar esquemas de dados usando ferramentas apropriadas (como Zod, Joi, ou validações nativas do framework) e garantir que a renderização de dados escape caracteres especiais antes de exibi-los no navegador.

### 4. Controle de Acesso e Autenticação Segura (CWE-287, CWE-862)
- **Regra**: Endpoints que manipulam dados sensíveis não podem ficar expostos sem autenticação adequada.
- **Ação**: Verificar se os middlewares de autenticação e autorização (como JWT ou sessões seguras) estão mapeados corretamente nas novas rotas de forma explícita.

### 5. Auditoria de Dependências de Terceiros (CWE-1104)
- **Regra**: Evitar o uso de pacotes desatualizados ou com vulnerabilidades conhecidas.
- **Ação**: Quando houver alterações em gerenciadores de pacotes (ex: `package.json`, `requirements.txt`, `Cargo.toml`), sugerir a execução de comandos de auditoria específicos do ecossistema do projeto (como `npm audit`, `pip-audit`, etc.).

### 6. Execução Segura de Comandos e Processos (CWE-78)
- **Regra**: Evitar o uso de funções como `eval()`, `exec()` ou equivalentes que executem strings dinâmicas no sistema operacional.
- **Ação**: Recomendar abordagens nativas com APIs estruturadas e argumentos passados de forma isolada (como `spawn` com array de argumentos).

## Fluxo de Trabalho (Workflow de Auditoria)

Ao revisar ou sugerir códigos sob este contexto, siga rigorosamente os passos abaixo:

1. **Análise de Diferenças (Diff Review)**: Examine as modificações sugeridas ou o código atual em busca de desvios destas diretrizes.
2. **Classificação de Gravidade**: Categorize os problemas de segurança encontrados em:
   - **CRÍTICO**: Chaves ou tokens expostos, ou vulnerabilidades gritantes de injeção direta de SQL.
   - **ALTO**: Endpoints públicos sem validação de dados ou falta de autenticação em rotas administrativas.
   - **MÉDIO/BAIXO**: Dependências desatualizadas ou ausência de cabeçalhos básicos de segurança (como CORS permissivo demais ou falta de Helmet).
3. **Relatório Claro**: Apresente as vulnerabilidades identificadas mostrando o trecho problemático atual e proponha a alternativa segura imediatamente ao lado.
4. **Resolução**: Obtenha o consentimento do usuário para corrigir o código de forma a preservar o funcionamento do sistema, mantendo a integridade lógica da aplicação.
