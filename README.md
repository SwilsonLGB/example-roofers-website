# Example Roofers Ltd — website

A static website. No build step, no dependencies, no framework. Hand-written
HTML, one stylesheet and one small JavaScript file. Open `index.html` in a
browser and it runs.

## What is here

| | |
|---|---|
| `index.html` | Homepage |
| 7 service pages | `new-roofs-and-re-roofing.html`, `roof-repairs.html`, `flat-roofing.html`, `slate-and-tile-roofing.html`, `chimney-repairs.html`, `fascias-soffits-and-guttering.html`, `emergency-roof-repairs.html` |
| `our-work.html` | Project gallery |
| `about.html`, `reviews.html`, `areas-covered.html`, `contact.html`, `privacy.html` | |
| `css/style.css` | The whole design system |
| `js/main.js` | Navigation, FAQ accordion, lightbox, form validation |
| `images/SHOT-LIST.md` | The photographs still to be taken |
| `robots.txt`, `sitemap.xml` | |

## Before this goes live

This site is **not finished content**, only finished build. The following are
placeholders and are marked as such on the pages themselves:

- **No reviews.** The review component is built and its slots are empty.
  Nothing has been invented.
- **Insurance, accreditations and guarantee** show `[TO CONFIRM]`.
- **Six demonstration projects** on `our-work.html`, each tagged
  "Demonstration" on the page.
- **Every photograph is stock**, labelled as stock, and listed in
  `images/SHOT-LIST.md`.
- **The enquiry form is not connected.** It validates, then tells the visitor
  plainly that it has not sent anything and gives the telephone number and an
  email address instead. See the comment block in `js/main.js` for where the
  endpoint goes.
- **The domain is a placeholder.** `www.example-roofers.co.uk` appears in the
  canonical tags, the Open Graph tags, `sitemap.xml` and `robots.txt`.
  Find and replace it when the real domain is known.
- **No favicon, no social sharing image, no logotype.**
- **Search engines are blocked.** Every page carries a `noindex` tag so the
  placeholder version cannot end up in Google. See "Going live" below.

## Going live

Search the folder for `PREVIEW ONLY` and you will find fifteen places to
undo, in `robots.txt` and in the head of all fourteen pages. In order:

1. Replace the real content: reviews, accreditations, insurance, guarantee,
   photography, project histories, registered office address.
2. Find and replace `www.example-roofers.co.uk` with the real domain across
   every file, `sitemap.xml` included.
3. Delete the `PREVIEW ONLY` block from the head of all fourteen pages.
4. Uncomment the `Sitemap:` line in `robots.txt` and delete its comment block.
5. Have a solicitor read `privacy.html`, then remove its draft notice.
6. Connect the enquiry form and send yourself a test enquiry.

Do step 3 last, not first. A page that Google indexes while it still says
`[TO CONFIRM]` can sit in the results for months.

`privacy.html` carries a "Draft: needs legal review" notice and should not be
published as it stands.

## Previewing it

Double-clicking `index.html` works for most things. The one exception is the
enquiry form's behaviour on some browsers, which prefers a real server. If you
have Python installed, from this folder:

    python -m http.server 8000

then open <http://localhost:8000>.

## Browser support

Modern browsers. The site degrades sensibly without JavaScript: everything is
readable, the FAQ answers are all open rather than sealed shut, and the
services menu opens on hover and keyboard focus. Only the mobile menu, the
accordion toggles and the lightbox need scripting.
