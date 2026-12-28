# JiGinn marketing site

Keep the site accurate, usable on a phone and safe to publish from a public repository.
See [README.md](README.md) for the build, data format and manual release steps.

## Benchmarks

- Verify each number against the reviewed results. Identify the model, reasoning effort, sample size and units. Explain which results contribute to each average.
- Keep the original Codex baseline separate from paired comparisons and synthetic trials. Label provisional and restricted results. Never turn a missing delivery into a zero or publish a staging score as a delivery.
- Update the score display, methodology, status and tests together when results change. Keep raw transcripts, private tasks, evaluator materials and local paths out of the site.

## Screenshots and interaction

- Every instructional screenshot, including those in FAQs, opens in the shared `#zoom` dialog. Use a button with an accessible name, meaningful image alt text and a caption. For a standalone image, use a `figure` with `figcaption` and a `button.screenshot` with `data-open="zoom"` and `data-zoom-title`.
- Keep step controls and arrow-key navigation exclusive to the tour. Preserve the selected step, scroll position and open FAQ. Support touch, keyboard, Escape and focus return.
- Keep screenshots and video current with the product. Label scripted examples, use the terminal artwork and check media for sensitive details.

## Verification and release

- Run the production build and browser tests. Check changed interactions at phone and desktop widths, including keyboard use and reduced motion.
- Inspect the public diff and built output for secrets and private content. Deployment is a separate, manually triggered release. Only publish when authorized and verify the live changes afterward.
