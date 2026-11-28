# Ndzinge-Makhamisa Law Group — V28

Static responsive single-page site. Native scrolling and lightweight CSS/IntersectionObserver motion. No build step required.

## Files
- index.html — page, SEO metadata and JSON-LD
- styles.css — responsive design
- script.js — native-scroll navigation, animations and email enquiry
- robots.txt — crawl instructions
- sitemap.xml — canonical homepage
- 404.html — Cloudflare Pages custom not-found page
- assets/ — approved branding, photos and provisional portraits

## Deployment and SEO
- Production canonical domain assumed: https://nmlawgroupbw.com/ (existing public firm website). Confirm before launch; if a different permanent domain is used, update the canonical URL, social metadata, JSON-LD, sitemap and robots.txt together.
- Cloudflare Pages: main branch, no framework, empty build command, output directory .
- After domain cutover, verify HTTPS, canonical hostname redirects (www or alternate host), 200 homepage and 404 status on unknown paths, robots.txt and sitemap.xml.
- Submit sitemap.xml in Google Search Console for the verified production domain; request indexing of the homepage. Do not submit preview URLs as separate production sites.
- Validate JSON-LD with Google's Rich Results Test and Schema.org validator; measure Core Web Vitals with PageSpeed Insights and real mobile devices. No ranking or indexing guarantee.
- The site has one indexable content page. Section fragments are not independent sitemap entries.
- Confirm client-approved qualifications, portraits, legal content and firm details before publication; the contact form opens an email application rather than submitting to a server.
- Do not change DNS/email records before approval.
