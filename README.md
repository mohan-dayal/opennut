# OpenNut

**An ark for farming knowledge**

Inspired by Noah’s Ark, we want to preserve the knowledge communities would need to grow food again after a disaster. Our aim is to leave a record that people can copy, adapt and keep even if OpenNut disappears.

Can a regenerative farm on barren land in Chiang Mai meet the basic nutritional needs of a family of three? OpenNut proposes documenting the work through first-person video, audio and geospatial observations.

This is an inception-stage research project. No field observations have been released. Project metrics, financial records and the proposed study format are public. The illustrations are AI-generated concepts.

[Volunteer by pull request](https://opennut.org/volunteer/) · [Open data](https://opennut.org/data/) · [Dashboard](https://opennut.org/dashboard/) · [Project board](https://github.com/orgs/opennut-ai/projects/1) · [Contribute](CONTRIBUTING.md) · [Agent instructions](AGENTS.md)

## Volunteer principles

We see OpenNut as God’s project and each of us as a particle working toward universal harmony. Everyone is a volunteer. Read the [core values](VALUES.md), [PR guide](CONTRIBUTING.md) and [OpenNut skill](.agents/skills/opennut/SKILL.md).

## GitHub as the public database

[Versioned public records](website/data/) feed the [data library](https://opennut.org/data/). The [daily workflow](.github/workflows/dashboard.yml) commits consented aggregate counts and public GitHub activity. Reviews of proposals, financial entries and future field observations happen through pull requests. Every merge rebuilds the public site. Clone the repository to preserve the data and history.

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
