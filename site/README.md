# JiGinn marketing site

The website builds to a standalone static directory with Vite. It needs no API or provider credentials. The harness can move into the repository root independently.

![JiGinn home page with the genie emerging from a terminal prompt](preview.jpg)

## Run locally

Use Node.js 24 and npm in `site/`.

```sh
npm ci
npm run dev
```

Run the same build and checks used for deployment. The first Playwright run needs a Chromium installation.

```sh
npm run build
npx playwright install chromium --only-shell
npm run test:browser
npm run preview
```

The build includes the Node tests. Browser tests use the production output on an isolated preview server. To test the [Azure emulator](https://learn.microsoft.com/en-us/azure/static-web-apps/local-development) instead, start `swa start ./dist --swa-config-location ./dist` and use `SITE_TEST_URL=http://localhost:4280 npm run test:browser` from a second terminal.

## Motion

Move the pointer across the page to draw a trail. Following a link to another section starts a single burst when the page scrolls. Keyboard navigation centers the burst on the link. Dialogs, tabs, and ordinary scrolling leave the effect off. **Pause effects** in the header turns off the animations and saves that choice in the browser. A system preference for reduced motion takes priority and hides the toggle.

The [scene animations](src/sky.js) use the illustrations’ native coordinates. Keep the canvas dimensions and light paths aligned with the artwork if you replace it. The [particle layer](src/particles.js) follows the active dialog and leaves the page when the last particle fades. Both use the same [light sprites](src/lights.js).

## Release and benchmark data

Edit [src/publication.js](src/publication.js) independently of the layout. The `release` and `report` exports start at `null`. A missing release shows **Release info**, GitHub notification instructions and the downloadable [starter spec](public/reading-list.md). A public release switches all three buttons to **Get JiGinn**. With no report, the site explains the method and why the comparison is paused. Update the status in [index.html](index.html) and its browser test if the comparison resumes before a report is public.

The expandable Codex baseline is independent of the paired report. Group assignment scores under `codexBaseline.final`, `.provisional` or `.restricted`. The mean uses only final grades. See [AGENTS.md](AGENTS.md) for publication and interaction guidelines.

| Export | Fields to provide |
| --- | --- |
| `release` | An object with `version`, `platform` (Linux and the architecture), and an HTTPS `url` to the published binary or archive. |
| `report` | An object with a short `title` identifying the model and study, an HTTPS `url` to the full report, and a `metrics` object. |
| `report.metrics[key]` | Each published metric needs numeric `jiginn` and `codex` values and a short `scope` string stating the sample size, denominator and any exclusions. |

| Key | Displayed quantity |
| --- | --- |
| `quality` | Mean independent score for delivered projects on a 500-point scale |
| `delivery` | Percentage of started assignments delivered, from 0 to 100 |
| `cost` | Mean API-equivalent cost in USD per assignment |
| `time` | Mean elapsed seconds per assignment |

Supply only measured pairs from the same study. Omit unavailable metrics. Zero is a measured value. The tests check that supplied pairs are complete and in range. The labels, measurement descriptions, and chart scales live in [src/benchmarks.js](src/benchmarks.js). If the comparison protocol changes, update those and the methodology dialog in [index.html](index.html) together. Keep test fixtures and unpublished evaluations out of `public/`.

## Deploy manually

The existing [Azure Static Web Apps workflow](../.github/workflows/azure-static-web-apps-red-grass-035d8a60f.yml) uses only `workflow_dispatch` on `main`. Once the workflow is on the default branch, use **Actions → Deploy JiGinn site → Run workflow** and select **main**. Pushes and pull requests do not publish anything.

The job builds and tests the site before passing only `site/dist` to Azure. It uses the GitHub OIDC token and the repository secret `AZURE_STATIC_WEB_APPS_API_TOKEN_RED_GRASS_035D8A60F`. The [Azure configuration](public/staticwebapp.config.json) is copied into the output. The social preview assumes `https://jiginn.com` as the public hostname.

See [manual workflow dispatch](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) and [prebuilt Azure deployments](https://learn.microsoft.com/en-us/azure/static-web-apps/build-configuration).

## Artwork and credits

[Artwork notes](ARTWORK.md) identify the terminal captures and include the illustration prompts. DM Sans and JetBrains Mono are self-hosted under the SIL Open Font License. Interface icons are from Lucide, the GitHub mark is from Simple Icons, and the model and provider marks are from LobeHub. The corresponding license files are in `public/fonts/` and `public/icons/`.
