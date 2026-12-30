# JiGinn marketing site

Keep the site accurate, usable on a phone and safe to publish from a public repository.
See [README.md](README.md) for the build, data format and manual release steps.

## Benchmarks

- Verify each number against the reviewed results. Identify the model, reasoning effort, sample size and units. Explain which results contribute to each average.
- Use repeatable development benchmarks. Publish only the latest completed qualifying result for each specification and harness/model configuration in the applicable generation. Include independently assessed work even if it was never applied. Label historical staging, provisional grades and restricted scope. Retain low scores. An unsuccessful run with no assessable product gets zero. A grading infrastructure failure gets no score. Keep attempt history and synthetic trials off the site.
- Separate product quality, autonomous completion, application to the workspace and production readiness. Keep matched comparisons on the same model and reasoning effort throughout, including delegates. Count all model calls in cost estimates.
- Keep the comparison focused on scores, elapsed time and estimated cost. Each score previews strengths and gaps on hover and focus. Selecting it opens the breakdown and any verified screenshots. Explain score caps and unassessed areas. Each benchmark name opens a dialog with its purpose, concrete checks and verified technology stack. Keep the measurement dialog focused on grading. Update the data and tests together. Keep raw transcripts, private tasks, evaluator materials and local paths out of the site.

## Screenshots and interaction

- Every instructional screenshot, including those in FAQs, opens in the shared `#zoom` dialog. Use a button with an accessible name, meaningful image alt text and a caption. For a standalone image, use a `figure` with `figcaption` and a `button.screenshot` with `data-open="zoom"` and `data-zoom-title`.
- Keep step controls and arrow-key navigation exclusive to the tour. Preserve the selected step, scroll position and open FAQ. Support touch, keyboard, Escape and focus return.
- Keep screenshots and video current with the product. Label scripted examples, use the terminal artwork and check media for sensitive details.

## Verification and release

- Run the production build and browser tests. Check changed interactions at phone and desktop widths, including keyboard use and reduced motion.
- Inspect the public diff and built output for secrets and private content. Deployment is a separate, manually triggered release. Only publish when authorized and verify the live changes afterward.
