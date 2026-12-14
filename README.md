# seeleveladvisory.com

Static website for See Level Advisory. Plain HTML/CSS/JS, no build step.

- Pages: `index.html`, `about/`, `expertise/`, `career-advice/`, `contact/`, `thanks/`, `404.html`
- Styles and scripts: `assets/style.css`, `assets/main.js`
- Forms post to FormSubmit (formsubmit.co), which emails each submission to seesee@seeleveladvisory.com. The first submission sends a one-time activation email to that inbox.
- Chinese translation: Weglot script in each page's `<head>` (existing Weglot project).
- Hosting: GitHub Pages, deployed from the `main` branch root. Every push to `main` goes live in about a minute.
- Custom domain: `CNAME` (www.seeleveladvisory.com). DNS is managed at Squarespace Domains.

Preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000.

## DigitalOcean droplet

`deploy/cloud-init.yaml` sets up a fresh Ubuntu droplet: Nginx serves this repo, the droplet
pulls `main` from GitHub every minute (so a push goes live within about a minute), and it
requests a Let's Encrypt HTTPS certificate on its own once the domain points at the droplet.
