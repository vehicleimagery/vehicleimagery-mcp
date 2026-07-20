# Contributing

Thanks for your interest in improving the Vehicle Imagery MCP server.

## Development setup

```bash
git clone https://github.com/vehicleimagery/vehicleimagery-mcp.git
cd vehicleimagery-mcp
npm install
```

## Common tasks

| Command             | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm run build`     | Build the server and library to `dist`        |
| `npm run typecheck` | Type check the source without emitting        |
| `npm test`          | Run the test suite (Vitest)                   |
| `npm run test:watch`| Run tests in watch mode                       |
| `npm run dev`       | Rebuild on change                             |

Please make sure `npm run typecheck` and `npm test` both pass before opening a pull request.

## Guidelines

- Tool descriptions are part of the product. They guide the assistant, so keep them precise and mention valid example values.
- Never write to stdout in server code. The stdio transport owns stdout, use `console.error` for diagnostics.
- Add or update a test when you change behavior.
- Match the existing code style (2 space indent, see `.editorconfig`).
- Update `CHANGELOG.md` under an `## [Unreleased]` heading.

## Releasing (maintainers)

1. Bump the version in `package.json` and `src/version.ts`.
2. Move the `Unreleased` changelog entries under the new version.
3. Commit, tag `vX.Y.Z`, and push the tag.
4. Creating a GitHub Release for that tag triggers the publish workflow (see `.github/workflows/publish.yml`).
