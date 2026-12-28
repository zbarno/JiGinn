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

[src/publication.js](src/publication.js) supplies the release and benchmark data. Set `release` to `null` for **Release info** and the [starter spec](public/reading-list.md). To show **Get JiGinn**, provide a `version`, a Linux `platform` including architecture and an HTTPS `url` for the binary or archive.

- `development` lists each task by `name`, with one `codex` result and a `jiginn` array of numbered attempts. Only final Codex scores count toward the baseline mean. An empty array means JiGinn has yet to run that task.
- `synthetic` lists each trial by `start`, `name` and `status`. Only accepted JiGinn deliveries opened a Codex comparison. The expandable list shows all other starts, where `codex` is `null`. Supplemental reviews follow delivery discrepancies and stay separate from matched results.
- Each result has a `score` out of 500, elapsed `seconds`, estimated API cost in `usd` and a short `reason`. Use `null` for missing totals. The optional `recorded` object supplies partial `seconds` and `usd`, marked with an asterisk. Development results carry their own `status`. Mark a run that failed before grading as `failed` with score 0.

Hover, focus or tap any score for its explanation. Escape, another tap or selecting elsewhere dismisses it. **How we measure** lists the purpose of each test. See [AGENTS.md](AGENTS.md) for publication checks.

## Deploy manually

The existing [Azure Static Web Apps workflow](../.github/workflows/azure-static-web-apps-red-grass-035d8a60f.yml) uses only `workflow_dispatch` on `main`. Once the workflow is on the default branch, use **Actions → Deploy JiGinn site → Run workflow** and select **main**. Pushes and pull requests do not publish anything.

The job builds and tests the site before passing only `site/dist` to Azure. It uses the GitHub OIDC token and the repository secret `AZURE_STATIC_WEB_APPS_API_TOKEN_RED_GRASS_035D8A60F`. The [Azure configuration](public/staticwebapp.config.json) is copied into the output. The social preview assumes `https://jiginn.com` as the public hostname.

See [manual workflow dispatch](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) and [prebuilt Azure deployments](https://learn.microsoft.com/en-us/azure/static-web-apps/build-configuration).

## Artwork and credits

[Artwork notes](ARTWORK.md) identify the terminal captures and include the illustration prompts. DM Sans and JetBrains Mono are self-hosted under the SIL Open Font License. Interface icons are from Lucide, the GitHub mark is from Simple Icons, and the model and provider marks are from LobeHub. The corresponding license files are in `public/fonts/` and `public/icons/`.
