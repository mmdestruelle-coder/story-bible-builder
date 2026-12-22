# Exercises: the banner and navigation bar

The header is built by header.js and styled by the "Site header" block in styles.css. Open both files side by side. Each exercise is small; do them in order.

## 1. Add a link (header.js only)
Add a "Trackers" entry to NAV that goes to trackers.html. Create a trackers.html by copying about.html and changing the heading. Reload: the link should appear and highlight when you are on that page.
What you learn: the menu is data; the code that draws it never changes.

## 2. Change the look (styles.css only)
- Make the brand mark a circle instead of a rounded rectangle (hint: border-radius: 50% and equal width and height).
- Give the active page link a different highlight: a filled pill instead of the underline (change the aria-current rule).
- Change --accent at the top of the file and watch everything that uses it move together. Do the same in the dark block so both themes stay consistent.
What you learn: tokens, and why colors live in one place.

## 3. Make the dropdown open on hover as well as click (header.js and styles.css)
Add mouseenter and mouseleave listeners in wire() that call open(true) and open(false). Then decide whether that is actually better on a touch screen, where there is no hover, and keep whichever you prefer. Either answer is right if you can say why.
What you learn: event listeners, and that a feature can be correct and still wrong for the device.

## 4. Harder: a logo image
Replace the TRME text mark with an SVG you draw (an inline <svg> in header.js). Keep the aria-label so the link still reads correctly to a screen reader.
What you learn: inline SVG, and accessibility that survives a visual change.

## 5. Harder: remember the mobile menu state
On phones the menu closes on every page load. Make it reopen if it was open when the user navigated, using sessionStorage, wrapped in try/catch. Then decide whether users would actually want that.
What you learn: browser storage, and asking whether a feature should exist.
