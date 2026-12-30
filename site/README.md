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

Move the pointer across the page to draw a trail. Following a link to another section starts a single burst when the page scrolls. Keyboard navigation centers the burst on the link. Dialogs, tour controls and ordinary scrolling leave the effect off. **Pause effects** in the header turns off the animations and saves that choice in the browser. A system preference for reduced motion takes priority and hides the toggle.

The [scene animations](src/sky.js) use the illustrations’ native coordinates. Keep the canvas dimensions and light paths aligned with the artwork if you replace it. The [particle layer](src/particles.js) follows the active dialog and leaves the page when the last particle fades. Both use the same [light sprites](src/lights.js).

## Release and benchmark data

[src/publication.js](src/publication.js) supplies the release and benchmark data. Set `release` to `null` for **Release info** and the [starter spec](public/reading-list.md). To show **Get JiGinn**, provide a `version`, a Linux `platform` including architecture and an HTTPS `url` for the binary or archive.

- Keep the reviewed baseline in `curated`. Give each specification open to updates its stable public `number`. The restricted record has no import key.
- Give each entry in `development` a name and a short application `topic`. Name the general engineering challenge in `problem`. In `why`, pose the question a developer needs to solve and identify the constraint that makes it difficult. Put scenario details in `checks` and list the verified technology `stack`.
- Each result has a `profile`, grade `status`, `score`, `review`, full-run `seconds` and estimated API cost in `usd`. Round time to the nearest second. Preserve provisional and restricted labels.
- Always include `usd`. Supply a nonnegative number for a complete estimate or `null` when usage or pricing is incomplete. The table shows **Unknown** for `null`. Reserve `0` for a confirmed zero estimate.
- Identify the work in `source`, including historical staging, privately returned changes or an applied product. Record `autonomous`, `applied` and `ready` separately as booleans or null for unknown. An unsuccessful run with no product gets 0 and a reason. For grading infrastructure failures, retain any prior qualifying grade or show an ungraded row with a null score.

In the [score explanations](src/codex-reviews.js), record what worked and what fell short. Where a breakdown exists, group the marks into categories totaling 500 available points. Mark unassessed credit with `null`. The displayed score uses the lower of the raw total and any applicable cap. Explain caps and qualifications in `note`.

**Quality & cost** shows US cents per point using the full estimated cost divided by the displayed score after any cap. A zero score has no cost per point. **Token efficiency** shows rounded counts and the share of input served from cache. Select a score for exact counts. Cached input and reasoning output are subsets. Totals include delegates, retries and internal reviews, and exclude independent grading.

**How we measure** explains the review process and grade labels. Hover over or focus a score to preview the findings. Select it for the full review. Escape closes the current dialog or preview. See [AGENTS.md](AGENTS.md) for publication checks.

### Refresh scores

Run `npm run import:results -- /path/to/publication.json` in `site/` with the independently checked, latest public measurements. Keep the input and full histories outside the repository. This manual command updates [src/results.json](src/results.json). The site bundles it at build time.

The input is an array with one row per specification number, harness, model and reasoning effort. Only matched profiles qualify here. Missing rows keep their prior result. Identical baseline measurements keep their verified review and screenshots. A replacement gets a new summary from the category counts, raw points, cap and qualifications. A grade of zero remains visible. Omit ungraded infrastructure failures from this file.

Supply the optional numeric `usage` object from the same run as the score. Include `input`, `output`, `cached` and `reasoning`. Use null for unreported cached or reasoning counts. If measured, `usage.delegates` contains the same four counts plus `requests` and `usd`. Keep this subset within the run totals. Use the importer’s canonical key order for reviewed rows. A replacement without usage has no counters. Reimporting an identical legacy record keeps its counts. Never import receipts or logs.

For assessed work, optional `points` contains one `[earned, maximum]` integer pair per group in the order of the [public Codex breakdown](src/codex-reviews.js). The maxima must match that breakdown and total 500. Earned points must total `raw` before any cap. The site supplies the labels. Omit `points` when no breakdown is available or no product exists. A changed breakdown requires a fresh review before the site shows specific findings again.

Attach reviewed findings and screenshots in [src/results.js](src/results.js). Use `JSON.stringify(Object.values(row))` on the imported row as the key. Keep the original approved PNGs in `public/benchmarks/` and set `screens.base` to the lowercase harness and configuration, for example `jiginn/opsboard-luna-medium`. Include a `desktop` or `mobile` caption for each verified view, matching the `-desktop.png` or `-mobile.png` suffix. Copy the SHA-256 digest for each approved PNG from its review receipt to `screens.sha256.desktop` or `screens.sha256.mobile`. The build checks the actual files and each image URL changes with its digest. Every graded interface needs both views. If a safe capture is unavailable, omit that view and explain why in `screenNote` on the review. Omit `screens` when neither view is available. Describe limitations of published captures in `screens.context`.

Check the diff, each model identifier, score, cost, time and delivery status against the authorized export. Run the build and browser tests before committing. Publishing remains a separate manual step.

## Deploy manually

The existing [Azure Static Web Apps workflow](../.github/workflows/azure-static-web-apps-red-grass-035d8a60f.yml) uses only `workflow_dispatch` on `main`. Once the workflow is on the default branch, use **Actions → Deploy JiGinn site → Run workflow** and select **main**. Pushes and pull requests do not publish anything.

The job builds and tests the site before passing only `site/dist` to Azure. It uses the GitHub OIDC token and the repository secret `AZURE_STATIC_WEB_APPS_API_TOKEN_RED_GRASS_035D8A60F`. The [Azure configuration](public/staticwebapp.config.json) is copied into the output. The social preview assumes `https://jiginn.com` as the public hostname.

See [manual workflow dispatch](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) and [prebuilt Azure deployments](https://learn.microsoft.com/en-us/azure/static-web-apps/build-configuration).

## Artwork and credits

[Artwork notes](ARTWORK.md) identify the terminal captures and include the illustration prompts. DM Sans and JetBrains Mono are self-hosted under the SIL Open Font License. Interface icons are from Lucide, the GitHub mark is from Simple Icons, and the model and provider marks are from LobeHub. The corresponding license files are in `public/fonts/` and `public/icons/`.
