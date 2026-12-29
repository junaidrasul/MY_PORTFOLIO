# Muhammad Junaid Rasul: portfolio

Single-page portfolio in plain HTML, CSS and JavaScript, served by a small Express app that also handles the contact form.

## Run it

```bash
npm install
npm run dev      # http://localhost:5000, restarts when server files change
```

Use `npm start` in production, or build the `Dockerfile`.

## Where things are

| Path | What it is |
| --- | --- |
| `public/index.html` | All page content |
| `public/assets/js/projects.js` | Project details, screenshots, demo and source links |
| `public/assets/js/main.js` | Hero field, dialogs, retrieval demo, contact form |
| `public/assets/css/styles.css` | All styles. Colours and spacing are variables at the top |
| `public/assets/img/projects/` | Project screenshots. See the README in that folder |
| `tools/resume.html` | Source of the resume PDF |
| `server/` | Express app and contact form delivery |

Only `public/` is served to visitors.

## Common edits

**Add a screenshot or demo link.** Put the image in `public/assets/img/projects/`, then set `cover`, `demo` or `repo` for that project in `projects.js`. Buttons and images appear once a value is set.

**Update the resume.** Edit `tools/resume.html`, open it in Chrome, print to PDF, and save it over `public/assets/Muhammad-Junaid-Rasul-Resume.pdf`. To use an existing resume, replace the PDF and keep the file name.

**Change the domain.** Update the URLs in the `<head>` of `index.html`, `robots.txt` and `sitemap.xml`.

## Contact form

The quickest setup is a free [Web3Forms](https://web3forms.com) key: paste it into `WEB3FORMS_KEY` at the top of `public/assets/js/main.js`.

Without that key, the form sends email through [Resend](https://resend.com). Copy the names from `.env.example` into your host's environment variables:

- `RESEND_API_KEY`: your Resend API key
- `CONTACT_TO`: the address that should receive messages
- `CONTACT_FROM` (optional): a sender on a domain you have verified

The app does not load a local `.env` file by itself. To test with one, run `node --env-file=.env server/server.js`.

If neither is set up, or sending fails, visitors can send the message themselves by WhatsApp, Gmail or their email app, with the text already filled in.

## Retrieval demo

"Ask this page something" builds TF-IDF vectors from every element with a `data-chunk` attribute, plus `projects.js`, and ranks them by cosine similarity. It runs in the browser and calls no external service. Edit the page text and the demo follows.
