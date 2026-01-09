# Catálogo Automotivo com IA Assistiva

REST API em Node.js + TypeScript seguindo arquitetura hexagonal (ports & adapters) com Prisma (SQLite) e Zod. A IA é parte do fluxo, mas sempre com timeout e fallback para não quebrar a operação.

## Requisitos
- Node 18+ (recomendado 20)
- pnpm/yarn/npm

## Configuração
1. Instale dependências:
   ```bash
   npm install
   ```
2. Copie `.env.example` para `.env` e ajuste as variáveis:
   - `DATABASE_URL`: já aponta para SQLite local `dev.db`.
   - `AI_ENABLED`: `true|false` para ligar/desligar IA.
   - `AI_PROVIDER`: `openai|gemini` (mocks determinísticos prontos para troca futura).
   - `AI_TIMEOUT_MS`: timeout do provider (default 2500 ms).
   - `OPENAI_API_KEY` / `GEMINI_API_KEY`: opcional nos mocks, obrigatórias em integrações reais.
   - `MIN_DESC_LEN`: tamanho mínimo considerado “boa” descrição.
3. Gere Prisma Client e migre:
   ```bash
   npx prisma migrate dev --name init
   ```

## Execução
- Dev (watch):
  ```bash
  npm run dev
  ```
- Build:
  ```bash
  npm run build
  ```
- Produção (após build):
  ```bash
  npm start
  ```

## Rotas
- `POST /v1/products`
- `PATCH /v1/products/:id`
- `GET /v1/products?search=...`
- `GET /v1/products/:id`

## Exemplos cURL
Criação (sempre chama IA):
```bash
curl -X POST http://localhost:3000/v1/products \
  -H "Content-Type: application/json" \
  -d '{"name":"pastilha de freio bosch gol","price":199.9,"stock":15}'
```

Atualização (chama IA somente se nome/categoria mudam ou descrição fraca):
```bash
curl -X PATCH http://localhost:3000/v1/products/<id> \
  -H "Content-Type: application/json" \
  -d '{"description":"Trocar em 20k km"}'
```

Busca (IA expande termos antes da query):
```bash
curl "http://localhost:3000/v1/products?search=freio gol"
```

## Quando a IA **não** é usada
- `AI_ENABLED=false` (feature flag desliga tudo).
- Timeout/erro do provider (fallback automático, loga warn e continua).
- Update apenas de preço/estoque (nenhum campo de texto mudou e descrição não é fraca).

## Como a IA participa (regras principais)
- **Create**: sempre consulta IA. Normaliza nome, sugere categoria, gera descrição se vazia/curta. Nunca sobrescreve campo forte enviado pelo usuário.
- **Update**: consulta IA se nome ou categoria mudaram ou se a descrição estiver vazia/muito curta. Atualizações só de preço/estoque não chamam IA.
- **Search**: IA expande termos (sinônimos/categorias relacionadas) antes de consultar o banco.
- Sempre retorna bloco `ai` na resposta, ex:
```json
{
  "product": { ... },
  "ai": {
    "used": true,
    "provider": "openai",
    "suggestions": {
      "normalizedName": "Pastilha De Freio Bosch Gol",
      "suggestedCategory": "Sistema de Freios",
      "generatedDescription": "..."
    },
    "warnings": []
  }
}
```

## Estrutura (Hexagonal)
- `domain/` entidades e invariantes.
- `application/` casos de uso e orquestração de IA.
- `ports/` contratos (repo, IA).
- `adapters/` http, prisma, providers de IA.
- `infrastructure/` env, logger, erros, prisma client.

## Observações
- Providers de IA são mocks determinísticos; pontos de integração reais já sinalizados.
- Timeout com `Promise.race`; erros/timeout não interrompem fluxo.
- Logs via pino (pretty em dev).
