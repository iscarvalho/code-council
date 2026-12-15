# Code Council

Três agentes de LLM trabalham juntos para gerar um componente React + TypeScript a partir de uma descrição em texto:

1. **Planner** escreve um plano: arquivos, API dos componentes, estado e casos de teste.
2. **Developer** implementa o plano, com testes em Testing Library.
3. **Reviewer** avalia o código contra o plano e dá uma nota de 0 a 10, com issues classificadas como `critical`, `major` ou `minor`.

Se o reviewer não aprovar, o developer recebe a review e tenta de novo, até atingir a nota mínima ou o limite de iterações. No fim, o app mostra a melhor versão: uma versão aprovada sempre vence uma não aprovada, e entre iguais vence a maior nota.

Cada papel pode usar um provider diferente (Anthropic, OpenAI ou DeepSeek). A interface acompanha cada etapa ao vivo, com tokens, custo estimado e latência.

## Como rodar

Requer Node.js 20 ou mais recente.

```bash
npm install
cp .env.example .env.local   # preencha as chaves e os modelos
npm run dev
```

Abra http://localhost:3000, descreva o componente e clique em **Run**.

### Variáveis de ambiente

| Variável | Descrição |
| --- | --- |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_MODEL` | Chave e id do modelo da Anthropic |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | Chave e id do modelo da OpenAI |
| `DEEPSEEK_API_KEY` / `DEEPSEEK_MODEL` | Chave e id do modelo da DeepSeek |

Hoje as seis variáveis são obrigatórias, mesmo para um provider que não esteja em uso.

## Configuração

- **Provider por papel**: o padrão fica em [`src/lib/agents/config.ts`](src/lib/agents/config.ts) e pode ser trocado na interface a cada execução.
- **Nota mínima e iterações**: ajustáveis na interface (até 5 iterações).
- **Preços**: [`src/lib/pricing.ts`](src/lib/pricing.ts) guarda o preço em US$ por milhão de tokens de cada provider. Os valores estão zerados, então o custo aparece como $0 até que sejam preenchidos.

## Estrutura

```
src/
├── app/
│   ├── page.tsx              # interface
│   └── api/
│       ├── run/route.ts      # POST: executa o fluxo e transmite eventos em NDJSON
│       └── test/route.ts     # GET: smoke test, só em desenvolvimento
├── components/council/       # formulário, timeline e resultado
├── hooks/useOrchestratorRun.ts
└── lib/
    ├── agents/               # prompts, schemas (zod) e saída estruturada com retry de JSON
    ├── llm/                  # providers Anthropic e compatíveis com a API da OpenAI
    ├── orchestrator/         # loop planner → developer ⇄ reviewer
    └── pricing.ts
```

## API

`POST /api/run`

```json
{
  "task": "Create a Counter component with increment, decrement and reset buttons.",
  "config": { "planner": "deepseek", "developer": "openai", "reviewer": "anthropic" },
  "maxIterations": 3,
  "minScore": 8
}
```

A resposta é um stream `application/x-ndjson`, com um evento por linha: `run:start`, `step:start`, `step:done`, `step:error`, `run:done` e `run:error`. Os tipos estão em [`src/lib/orchestrator/types.ts`](src/lib/orchestrator/types.ts).

## Limitações conhecidas

- O código gerado não é executado: nem typecheck nem os testes rodam. O reviewer avalia só pela leitura.
- `/api/run` não tem autenticação nem rate limit. Não publique o app com chaves reais sem proteger essa rota.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção |
| `npm run start` | serve o build |
| `npm run lint` | ESLint |
