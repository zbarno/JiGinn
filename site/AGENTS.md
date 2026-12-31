# JiGinn marketing site

Keep the site accurate, usable on a phone and safe to publish from a public repository.
See [README.md](README.md) for the build, data format and manual release steps.

## Benchmarks

- Use the complete validated measurement snapshot. Publish the latest qualifying measurement per specification, harness, model and reasoning effort, including zero for no submission. Never choose the best historical result. Include returned isolated submissions under the same assessment rules.
- Exclude cancellations, incomplete assessments, diagnostic work, infrastructure failures and out-of-scope results. Keep internal labels, logs, author identities, evaluation materials and local paths private. Report qualified sample sizes. Compare like settings and include all model calls in the cost estimate.
- Show the score, elapsed time and cost. Explain strengths and gaps on hover and focus. Selecting a score opens a breakdown with any binding ceiling and verified desktop and phone captures. Keep the measurement dialog about the engineering tests and grading. Test data, images and interactions together.

## Screenshots and interaction

- Every instructional screenshot, including those in FAQs, opens in the shared `#zoom` dialog. Use a button with an accessible name, meaningful image alt text and a caption. For a standalone image, use a `figure` with `figcaption` and a `button.screenshot` with `data-open="zoom"` and `data-zoom-title`.
- Keep step controls and arrow-key navigation exclusive to the tour. Preserve the selected step, scroll position and open FAQ. Support touch, keyboard, Escape and focus return.
- Keep screenshots and video current with the product. Label scripted examples, use the terminal artwork and check media for sensitive details.

## Verification and release

- Run the production build and browser tests. Check changed interactions at phone and desktop widths, including keyboard use and reduced motion.
- Inspect the public diff and built output for secrets and private content. Deployment is a separate, manually triggered release. Only publish when authorized and verify the live changes afterward.
