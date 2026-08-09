# Repository Guidelines

## Project Structure

- `src/` contains the React application.
- `src/data/questions.json` is the replaceable question bank; do not hard-code pilot questions in components.
- `src/components/` contains screens and reusable fields, while `src/lib/` contains storage, progress, result filtering, and share-codec logic.
- `tests/` contains Vitest tests for framework-independent behavior.
- `docs/` records technical decisions and temporary pilot assumptions.

## Development Commands

```bash
npm install          # install dependencies
npm run dev          # start the Vite development server
npm test             # run the Vitest suite
npm run typecheck    # validate TypeScript
npm run build        # create the production bundle
npm run preview      # serve the production bundle locally
```

Run `npm test`, `npm run typecheck`, and `npm run build` before opening a pull request. No server or database is required for the pilot.

## Coding Style

Use TypeScript with two-space indentation and semicolons, matching the existing files, and keep React components focused on presentation and interaction. Use `PascalCase` for components and types, `camelCase` for functions and variables, and `kebab-case` for CSS class names. Keep business rules in `src/lib/` and keep question content in JSON. Use the existing CSS variables and theme classes before adding one-off colors.

## Testing

Add or update Vitest coverage for progress calculations, 300/500-character limits, skipped answers, empty-section filtering, local draft parsing, and share payload compatibility. Use `*.test.ts` names under `tests/`. Test the mobile layout and direct `?data=` links manually when changing screens or CSS.

## Pull Requests and Security

Use short imperative commits with prefixes such as `feat:`, `fix:`, or `docs:`. PRs should explain the user flow affected and list validation commands. Never commit `.env` or secrets; use `.env.example`. Pilot share URLs contain answer data and must not be treated as a secure production storage mechanism.
