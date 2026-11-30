# Appendix A: Local models and version changes

_Appendices_

Generated from the book by `tools/make_code_readmes.py`; do not edit by hand.

## Run it

```sh
cd appA
npm ci
docker compose up -d --wait
docker compose exec ollama ollama pull qwen2.5:1.5b
docker compose exec ollama ollama pull nomic-embed-text
```

Every command assumes `../.env` exists: copy `.env.example` at the repository root to `.env` and add your key.
Docker serves this chapter on 127.0.0.1 port 7300, so it can run alongside other chapters. `docker compose down -v` removes it and its data.

## Scripts

| Command | Runs |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |

## Listings in reading order

| File | Section |
|---|---|
| [`src/model.ts`](src/model.ts) | One switch, two profiles |
| [`compose.yaml`](compose.yaml) | The local profile: Ollama in Docker |

## Supporting files not printed in the book

- [`src/01-summarise.ts`](src/01-summarise.ts)
- [`src/02-tool.ts`](src/02-tool.ts)
- [`src/03-structured.ts`](src/03-structured.ts)
- [`src/04-repeat.ts`](src/04-repeat.ts)
- [`src/05-embed.ts`](src/05-embed.ts)
- [`src/config.ts`](src/config.ts)
