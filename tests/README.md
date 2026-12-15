# Portfolio tests

Run the dependency-free configuration tests (optional developer tooling):

    node tests/config.test.cjs

No Node.js or packages are needed to run the website itself.

## Browser checklist

1. Double-click index.html with the default configuration: LinkedIn should work, GitHub should be hidden, resume links should work.
2. Put your actual GitHub profile URL in js/config.js and refresh. The same link appears in the hero, contact and footer. Remove the value and refresh to hide all locations again.
3. Change the configured email and phone temporarily. Verify visible text, mailto/tel targets, the copy button and the contact form draft; do not send a test message.
4. Change theme and reload. Verify desktop/mobile navigation, filters, all case-study dialogs, and keyboard focus.
5. Check 320px, 375px, 768px and desktop layouts. Verify the custom 404 page when deployed.
6. Restore the correct configuration before publishing.
