# OpenNut

Can a regenerative farm on barren land in Chiang Mai meet the basic nutritional needs of a family of three? OpenNut proposes documenting the work through first-person video, audio and geospatial observations.

This is an inception-stage research project. No field observations have been released. Project metrics, financial records and the proposed study format are public. The illustrations are AI-generated concepts.

[Volunteer by pull request](https://opennut.org/volunteer/) · [Open data](https://opennut.org/data/) · [Dashboard](https://opennut.org/dashboard/) · [Project board](https://github.com/orgs/opennut-ai/projects/1) · [Contribute](CONTRIBUTING.md) · [Agent instructions](AGENTS.md)

## Run locally

Use Node.js 20 or newer and Python 3. No packages are required for the static preview. For release checks run `npm ci` and `node analytics/validate.mjs`. See [analytics](analytics/README.md) for the counter and daily archive.

```sh
node build.mjs
node check.mjs
python3 -m http.server 8000 --directory dist
```

Visit http://localhost:8000 and rebuild after editing. HTML fragments live in pages/. Shared assets live in website/. The build adds navigation, metadata, robots.txt and a sitemap. Only dist/ is served. Set SITE_URL to override the canonical origin without a trailing slash.

Pushes to main deploy automatically through Vercel using vercel.json. To publish manually from the linked project, run `vercel --prod` after review.

## License

[MIT](LICENSE) covers this repository. No future dataset, personal records or endorsement rights are granted by contributing.
