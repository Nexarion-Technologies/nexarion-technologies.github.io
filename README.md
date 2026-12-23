# nexarion-technologies.github.io

Static, zero-framework proof site for [Nexarion Technologies](https://www.nexariontechnologies.com/): an interactive overview of the **Keystone** operating model, showcase cards for the four public demo repositories, planned flagship patterns, and an explanation of the public/private publication boundary.

- Plain HTML, CSS and vanilla JavaScript. **No build step, no package manager, no third-party requests** (system fonts only).
- Content is limited to public information from [`Nexarion-Technologies/.github`](https://github.com/Nexarion-Technologies/.github) and the four public demos. Everything shown is synthetic or conceptual. See the [publication policy](https://github.com/Nexarion-Technologies/.github/blob/main/PUBLICATION_POLICY.md).

## Layout

```text
index.html                 single-page site
404.html                   not-found page
assets/css/styles.css      all styling
assets/js/site.js          nav, reserved image slots, footer year
assets/js/keystone.js      interactive Keystone overview
assets/img/favicon.svg
assets/brand/              reserved slots for brand assets (see assets/brand/README.md)
scripts/check_site.py      offline reference + publication-hygiene check
.github/workflows/pages.yml  GitHub Pages deployment (actions/deploy-pages)
CNAME.example              optional custom-domain record
```

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Opening `index.html` directly from disk also works (all references are relative).

## Verify before every push

```bash
python3 scripts/check_site.py
```

Checks that every local link and `#fragment` resolves, that no third-party scripts/styles are loaded, and that no private addresses, internal hostnames or secret-shaped strings are present. CI runs the same script before deploying.

## Publish with GitHub Pages

A user/organization Pages site must live in a **public** repository named `nexarion-technologies.github.io` under the `Nexarion-Technologies` organization.

1. Create the public repository `Nexarion-Technologies/nexarion-technologies.github.io` (empty, no template files).
2. Push this folder's contents to `main`.
3. In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
4. The `Deploy GitHub Pages` workflow publishes the site at `https://nexarion-technologies.github.io/`.
5. Add the repository description and topics, and confirm the organization's secret scanning and push protection are enabled.

## Optional custom domain (`proof.nexariontechnologies.com`)

1. In **Settings → Pages → Custom domain**, enter `proof.nexariontechnologies.com` and save. (With the Actions deployment the `CNAME` file is optional; `CNAME.example` is provided if you prefer to keep the domain in the repository: rename it to `CNAME` and add it to the staging step in `pages.yml`.)
2. In Cloudflare DNS, add **CNAME `proof` → `nexarion-technologies.github.io`**, with proxy status **DNS only** (grey cloud) until GitHub has issued the certificate.
3. When GitHub reports the DNS check passed, enable **Enforce HTTPS**. You may then switch the Cloudflare record to proxied (set SSL/TLS mode to **Full (strict)**).
4. The canonical, `og:url` and `og:image` URLs in `index.html` already point at the production mount, `https://www.nexariontechnologies.com/proof/` (edge nginx reverse proxy to this Pages site).
5. Consider verifying the domain at the organization level (Settings → Pages → Add a domain) to prevent subdomain takeover.

## Brand assets

Each demo card reserves a 1280×640 slot. Drop files named as listed in `assets/brand/README.md`; a placeholder shows until the file exists, and no code change is needed.

## Content rules

Never add: client names or data, internal hostnames or addresses, private repository links, credentials or tokens, unpublished Keystone specifications, or screenshots of real systems. Planned patterns stay conceptual until their repositories are published.

## License

Not yet set. Decide before the first public push (matching the demo repositories' MIT license is the obvious choice for code; brand assets may need separate terms).
