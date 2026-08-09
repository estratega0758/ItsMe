# Repository Guidelines

## Project Structure & Module Organization

This repository is currently an empty scaffold: no application source, tests, assets, or build configuration are committed yet. As implementation is added, keep the top level predictable:

- `src/` — production code, organized by feature or domain.
- `tests/` — automated tests mirroring the `src/` structure.
- `assets/` — images, fixtures, and other non-code resources.
- `docs/` — developer or user documentation.

Keep generated output and local dependencies out of version control (for example, `dist/`, `build/`, and `node_modules/`).

## Build, Test, and Development Commands

No build, test, or local-development commands are configured yet. When a toolchain is introduced, expose stable commands through its standard manifest (such as `package.json` scripts or a `Makefile`) and update this guide. Typical names are:

```text
npm run dev    # start the local development server
npm test       # run the automated test suite
npm run build  # create a production build
```

Use only commands supported by the chosen stack, and document required setup or services alongside them.

## Coding Style & Naming Conventions

No formatter or linter is configured yet. Use the ecosystem’s canonical formatter once a language is selected; use spaces rather than tabs, with two-space indentation for JSON, YAML, and JavaScript/TypeScript. Prefer `camelCase` for functions and variables, `PascalCase` for types and components, and descriptive `kebab-case` filenames. Add formatter and linter configuration to the repository rather than relying on editor defaults.

## Testing Guidelines

There is no testing framework or coverage threshold yet. Place tests in `tests/`, mirror production paths, and use the framework’s conventional names such as `*.test.*` or `*_test.*`. Every feature and bug fix should include focused automated coverage; add a regression test for each resolved defect.

## Commit & Pull Request Guidelines

There is no existing Git history from which to infer a project convention. Use short, imperative, focused commits with a conventional prefix, for example `feat: add user profile` or `fix: handle empty response`. Pull requests should describe the change and motivation, list validation commands and results, link a relevant issue when one exists, include screenshots for UI changes, and call out configuration or environment-variable changes.

## Security & Configuration

Never commit credentials, tokens, or private certificates. Use environment variables and provide a non-secret `.env.example` when configuration is required. Keep dependency and generated files reviewable and update this guide whenever the project’s setup changes.
