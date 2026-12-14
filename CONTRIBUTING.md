# Contributing to RepoGraph

Thank you for contributing to RepoGraph. Because RepoGraph analyzes user source repositories in browser memory, every contribution must uphold strict privacy, safety, accessibility, and static-analysis honesty standards.

## Engineering Rules

1. **Frontend-Only Architecture:** Never introduce backend servers, proxy endpoints, telemetry trackers, or external AI APIs.
2. **Untrusted Input Safety:** Treat all archive paths and file contents as untrusted input. Never evaluate uploaded code or render unescaped source strings as HTML.
3. **Pure Core Logic:** Keep parsers, resolvers, graph metrics, and layouts in `src/core/` free of React imports so they can be verified directly with Vitest.
4. **Visual & Copy Standards:**
   - Do not use emojis anywhere in UI components, sample data, or documentation.
   - Use standard hyphens (`-`) or colons rather than em dashes.
   - Adhere strictly to semantic CSS design tokens in `src/index.css` (deep charcoal, teal, cool blue, green, amber, red - no purple/violet hues).
   - Never rely on color alone to distinguish relationship types or node states.

## Verification Checklist Before Opening a Pull Request

```bash
npx --no-install tsc --noEmit
npx --no-install vitest run
node tests/architecture.mjs
python tests/verify_release.py
npm run build
```

See the [contributor guide](docs/contributing/CONTRIBUTOR_GUIDE.md) for module boundaries and browser checks.
