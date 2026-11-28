# Ndzinge-Makhamisa Law Group — Blue Edition V3

Static responsive website with midnight navy and light blue, Lenis smooth scrolling, scroll parallax and sliding navigation. No build step or package installation required.

## Files

- `index.html` — page content and structure
- `styles.css` — visual design, responsiveness and animation styles
- `script.js` — smooth scrolling, parallax, navigation and enquiry interactions
- `favicon.svg` — site icon

## Preview locally

Open `index.html` in a browser, or run `python -m http.server 8000` from this folder and open http://localhost:8000.

## GitHub and Cloudflare Pages

1. Create a GitHub repository (e.g. `nmlg-website`). A private repository is recommended while the client reviews the design.
2. Upload the contents of this folder to the repository root, then commit the files to `main`.
3. In Cloudflare, open Workers & Pages and create a Pages project connected to the GitHub repository.
4. Select `main` as the production branch, choose no framework, leave the build command empty, and set the build output directory to `.` (repository root).
5. Deploy, test the generated Pages URL, and only connect the firm's existing domain after approval.

## Before launch

- Confirm all legal content, team names and contact information with the client.
- Replace team initials with approved portraits and architectural imagery with approved assets. The current images, fonts and Lenis are loaded from external services; internet access is required for these resources. Native scrolling and fallback fonts remain available if those libraries or fonts fail.
- The enquiry form prepares a message in the visitor's email application; it is not a server-side submission form. Do not send confidential information through it.
- Test on real mobile and desktop devices, including live third-party resources.
- Do not change existing DNS or email records until the new site is approved.
