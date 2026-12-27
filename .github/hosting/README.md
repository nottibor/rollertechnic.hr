# Public website

Cloudflare Workers Builds builds `main` for the assets-only Worker `rollertechnic-site`.
Build command: `npm run build`. Deployment command: `npm run deploy`.
The public hostname is managed in Cloudflare, separately from the portal and quote endpoint.

To validate a checkout locally with Node 24 and Python 3:

```sh
npm ci
npm run build
npm run deploy -- --dry-run
```

The build stages the public Webflow export, applies the consent, branding and layout changes from
`prepare.py`, generates translations and tools from `.github/i18n`, checks the output, and writes
`dist/`. Never deploy the repository root. The portal is a separate application.

`htmlHandling: "none"` keeps existing `.html` URLs stable. `routes.py` generates the directory
index rewrites and checks that every sitemap entry maps directly to a file. To recover a release,
roll back the website deployment in Cloudflare and revert the corresponding change in GitHub.
