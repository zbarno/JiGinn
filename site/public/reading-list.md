# Build a tiny reading list

Create a single-page reading list that works offline. Use HTML, CSS and plain JavaScript with no external dependencies.

## What I need

- Add a book by its title and author. Trim whitespace and reject empty fields.
- Mark books as read and switch between all, unread and read books.
- Preserve the list, status and order across page reloads using local storage.
- Show how many unread books remain. Include a clear empty state for each view.
- Support keyboard navigation, visible focus and narrow mobile screens.

## Checks

- Add two books, mark one as read and switch filters. Check the titles and counts in each view.
- Reload the page and confirm that both entries and their states are preserved.
- Confirm a whitespace-only title cannot create an entry.
- Check that a title containing angle brackets appears as plain text.

List the files you plan to create and the checks you can run locally. Keep changes in this project. Report any checks that still need a human.
