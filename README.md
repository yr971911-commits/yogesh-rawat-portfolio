# Yogesh Rawat — Developer Portfolio

A static, responsive portfolio built with HTML5, CSS3, vanilla JavaScript and original CSS/SVG illustrations. No dependencies, frameworks, installation or build step required. Content is based on the supplied portfolio requirements and original resume.

## Folder structure

~~~text
yogesh-rawat-portfolio/
├── .vscode/
│   └── settings.json
├── assets/
│   ├── images/
│   ├── icons/
│   └── resume/
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── animations.css
├── js/
│   ├── config.js           ← Edit your public URLs/details here
│   ├── config-bindings.js  ← Connects configuration to the HTML
│   └── script.js           ← UI and application behavior
├── tests/
│   ├── config.test.cjs
│   └── README.md
├── 404.html
├── index.html
├── README.md
├── robots.txt
├── sitemap.xml
└── .gitignore
~~~

## Run locally

1. Extract the ZIP.
2. Open the included folder.
3. Double-click index.html, or open it in any modern browser. All styles, filters and case studies work without a server.
4. An optional local static server can be used for browser features that require a secure context. The copy button also has a local fallback.

## Customize (one configuration file)

Open **js/config.js** in VS Code. All public account links, email, phone number, resume path, photo path and optional social/SEO URLs live in this file. The HTML contains data-binding attributes rather than hardcoded account links.

For GitHub, edit only:

~~~js
github: "https://github.com/YOUR_USERNAME",
~~~

Replace YOUR_USERNAME with your actual GitHub username, save, and refresh the browser. The Hero, Contact and Footer links all use this single value. When the value is empty, all three are hidden. No GitHub URL was supplied, so it is empty initially.

- LinkedIn: edit social.linkedin in config.js.
- Contact: edit contact.email and contact.phone. The copy button and email form use the same email value. The form prepares a draft, not an automatic submission.
- Photo: add your real profile.jpg in assets/images and set assets.showProfileImage to true in config.js. An invalid photo falls back to the initials.
- Resume: the original PDF is included; update assets.resume if changing the relative PDF path. Keep it inside assets/.
- SEO: set seo.siteUrl and seo.socialImage only after real deployment. Update sitemap.xml and robots.txt separately because search-engine crawlers need static files.
- CSS remains in the css folder. Content and case studies remain in index.html. JS behavior remains separated from configuration.
- 404.html is included. Confirm its return link against the actual hosting path; for nested deployed URLs, use the actual homepage path if necessary.

No dependency or build step is required; script files are classic scripts, so they also work directly from disk.

## Tests

Optional configuration tests use Node's built-in modules only: run `node tests/config.test.cjs` from the portfolio root. See tests/README.md for the browser checklist.

## Deployment: GitHub Pages

1. Create a GitHub repository under your account (for example, yogesh-rawat-portfolio).
2. Upload the **contents** of this folder to the repository root, preserving paths; commit.
3. In repository Settings > Pages, choose "Deploy from a branch", select the main branch and root (/) folder, and save.
4. Open the domain GitHub Pages assigns and validate the site. No build command is needed.
5. Update the sitemap and sharing metadata using your actual published URL, including the repository subpath where applicable.

## Deployment: Netlify

1. Sign into Netlify and create a site using manual deployment.
2. Drop the extracted folder containing index.html into the deployment area.
3. Use the assigned URL to check the portfolio. If using Git integration instead, select the repository, leave build command empty, and set publish directory to the repository root.
4. Configure SEO URLs after the actual domain is assigned.

## Deployment: Vercel

Import a repository containing these files, select the static/Other framework preset, omit the build command, and use the root as the output directory. Deploy and confirm the assigned URL. No Node.js project or backend is required.

## SEO before publishing

- Set seo.siteUrl and seo.socialImage in js/config.js. For crawlers that do not execute JavaScript, configure canonical and Open Graph metadata statically at deployment as needed.
- Replace the reserved example.invalid placeholder in sitemap.xml with the actual homepage URL; never submit the template unchanged.
- Add the actual Sitemap URL in robots.txt.
- Verify profile, resume and contact details are approved for public display before publishing. The original PDF contains contact information.
- Use Lighthouse or PageSpeed Insights after deployment to measure performance, accessibility, best practices and SEO. A score of 90+ is a target, not a claimed result.

## Final verification checklist

- [ ] Open directly from disk and from your published site.
- [ ] Check 320px, 375px, 768px, laptop and desktop layouts.
- [ ] Toggle themes and reload to check saved preference.
- [ ] Open and close mobile navigation, then follow every anchor.
- [ ] Filter skills and projects, return to All; open each case study, close with Escape and verify focus restoration.
- [ ] Expand each key-contributions panel.
- [ ] Check all resume download links.
- [ ] Use keyboard navigation and reduced-motion preferences.
- [ ] Check copy email and form validation. With an email app configured, review the generated draft without sending.
- [ ] Review all seven projects, education and contact information for accuracy.
- [ ] Confirm no console errors and check Lighthouse on the final URL.

## Privacy

This site only stores the user's chosen theme in localStorage when available. No tracking, analytics, external fonts, fake metrics, API keys or submission backend are included. Configured LinkedIn and GitHub links open using safe external links. Configuration is public, so never put passwords or API keys in it.

## Verification performed during package creation

Static checks and dependency-free configuration tests passed for JavaScript syntax, GitHub link visibility and binding, LinkedIn/contact/resume binding, SEO and structured data, rejected unsafe URLs, project and skill content, local assets, and original resume byte integrity. Automated browser layout and interaction tests could not be run because the available local Chromium executable was missing and the browser environment blocked local-file navigation. Use the browser checklist above before publishing; no Lighthouse score is claimed.
