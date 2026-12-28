# Development

Install dependencies:

```bash
npm install
```

Build the node. Output goes to `dist/`:

```bash
npm run build
```

Publishing happens in GitHub Actions. Push a version tag to run `.github/workflows/publish.yml`. The workflow publishes the package to npm with provenance.
