# LLM Wiki — Design Spec
**Data:** 2026-06-30
**Estado:** aprovado

---

## Propósito

Wiki pessoal em Obsidian que serve como **memória de trabalho persistente para o Claude** entre conversas. Não é documentação para o utilizador ler — é um briefing técnico denso que o Claude lê no início de cada sessão para entregar trabalho mais preciso com menos tokens gastos.

Distinto do sistema `memory/` do Claude Code (que guarda comportamento e preferências do Claude): o wiki guarda **conhecimento compilado** — decisões técnicas, padrões de código, contexto de projectos, artigos externos digeridos.

---

## Localização

```
C:\CEREBRO DO CLAUDE\
```

Caminho fixo, acessível de qualquer projecto neste PC.

---

## Estrutura de Pastas

```
C:\CEREBRO DO CLAUDE\
│
├── Clippings/                     # fontes brutas (artigos, PDFs, notas)
│   └── AI 2027.md                 # exemplo já existente
│
├── wiki/
│   ├── projetos/                  # eixo principal — separação de contextos
│   │   ├── padel4um/
│   │   │   ├── overview.md        # stack, decisões-chave, padrões de código
│   │   │   ├── arquitetura.md     # fluxos, integrações (Vendus, Supabase, etc.)
│   │   │   └── pendencias.md      # o que está em curso / próximos passos
│   │   └── <outro-projeto>/       # cada projecto é isolado
│   │       └── overview.md
│   │
│   ├── ia/                        # conhecimento cross-projecto sobre IA/tecnologia
│   ├── dev/                       # ferramentas, padrões, libs preferidas
│   └── negocios/                  # Angola, mercado, estratégia de negócio
│
├── index.md    # índice master — Claude lê SEMPRE no início
├── log.md      # registo append-only de ingestões e actualizações
└── SCHEMA.md   # convenções do wiki (instrução para o Claude)
```

**Regra de separação:** cada pasta de projecto é um contexto isolado. O Claude nunca mistura contexto entre projectos a não ser por instrução explícita do utilizador.

---

## Mecanismo de Activação

### Ordem de execução no início de cada conversa

1. `using-superpowers` skill dispara (já configurado globalmente)
2. `~/.claude/CLAUDE.md` global é carregado — contém a instrução de verificar o wiki
3. Claude lê `log.md` → identifica o que já está processado
4. Claude verifica `Clippings/` → se houver ficheiros não registados no log, processa-os antes de qualquer tarefa
5. Claude lê `index.md` → carrega o mapa completo do wiki
6. Claude detecta o projecto activo pelo directório de trabalho actual
7. Claude carrega `wiki/projetos/<nome>/` — se não existir, cria o registo inicial
8. Só então responde à tarefa do utilizador

### Instrução a adicionar ao `~/.claude/CLAUDE.md` global

```markdown
## Wiki Pessoal — Memória de Trabalho

Localização: C:\CEREBRO DO CLAUDE\

No início de CADA conversa, sem excepção:
1. Lê `log.md` — identifica o que já está processado
2. Verifica `Clippings/` — se houver ficheiros não registados no log,
   informa o utilizador e processa-os antes de começar qualquer tarefa
3. Lê `index.md` — carrega o mapa do wiki
4. Detecta o projecto activo pelo directório de trabalho (cwd)
5. Carrega `wiki/projetos/<nome>/` integralmente
   - Se a pasta não existir: cria o registo inicial com base no que
     descobrires (CLAUDE.md do projecto, estrutura de pastas, stack)
6. Só após estes passos, responde à tarefa solicitada

Língua do wiki: português.
Formato das páginas: denso, estruturado (headers + listas + tabelas).
Sem prosa longa — cada página é um briefing técnico, não documentação.
```

---

## Workflow de Ingestão (Clippings → Wiki)

Quando é detectado um ficheiro novo em `Clippings/`:

1. Ler o ficheiro completo
2. Identificar: tema principal, conceitos-chave, entidades, contradições com páginas existentes
3. Criar ou actualizar página(s) na pasta temática correcta (`wiki/ia/`, `wiki/dev/`, etc.)
4. Actualizar `index.md` com as novas entradas
5. Acrescentar linha em `log.md`:
   ```
   ## [2026-06-30] ingest | AI 2027.md → wiki/ia/ai-2027.md
   ```

---

## Workflow Durante uma Conversa de Desenvolvimento

- Decisão técnica tomada → actualiza página do projecto no final da sessão
- Padrão ou preferência nova descoberta → regista em `wiki/dev/`
- Funcionalidade verificada → actualiza `wiki/projetos/<nome>/pendencias.md`

---

## Formato das Páginas Wiki

```yaml
---
projecto: padel4um          # ou "global" para cross-projecto
tema: arquitetura
atualizado: 2026-06-30
fontes: [AI 2027.md]        # apenas para páginas derivadas de Clippings
---
```

- Cabeçalhos curtos (`##`, `###`)
- Listas e tabelas em vez de parágrafos
- `[[wikilinks]]` para ligar conceitos entre páginas
- Sem comentários sobre "o que foi feito" — só o conhecimento em si

---

## Ficheiros Especiais

### `index.md`
Catálogo de tudo no wiki. Uma linha por entrada:
```
- [[wiki/projetos/padel4um/overview]] — Next.js 15 + Supabase + Vendus, loja Angola
- [[wiki/ia/ai-2027]] — cenário IA 2025-2027, OpenBrain, AGI race
```
Claude lê este ficheiro primeiro em cada conversa.

### `log.md`
Registo append-only. Formato parseável:
```
## [YYYY-MM-DD] <tipo> | <origem> → <destino>
```
Tipos: `ingest`, `update`, `create`, `lint`

### `SCHEMA.md`
Instrução de como o wiki está organizado. Claude lê quando há dúvida sobre onde colocar algo novo.

---

## Restrições e Regras

| Regra | Detalhe |
|-------|---------|
| Isolamento de projecto | Nunca misturar contexto entre projectos sem instrução explícita |
| Ingestão antes da tarefa | Clippings novos são sempre processados antes de qualquer resposta |
| Wiki é do Claude | Páginas escritas para serem lidas por mim, não pelo utilizador |
| Língua | Português em todo o wiki |
| Verificado ≠ existente | Nunca marcar algo como feito só porque o código existe — verificar sempre |

---

## Estado Inicial

- [x] Vault criado em `C:\CEREBRO DO CLAUDE\`
- [x] Pasta `Clippings/` existe com primeiro ficheiro (`AI 2027.md`)
- [ ] Estrutura de pastas `wiki/` a criar
- [ ] `index.md`, `log.md`, `SCHEMA.md` a criar
- [ ] `wiki/ia/ai-2027.md` — primeira ingestão a fazer
- [ ] `wiki/projetos/padel4um/` — primeiro registo de projecto a criar
- [ ] Instrução adicionada ao `~/.claude/CLAUDE.md` global
