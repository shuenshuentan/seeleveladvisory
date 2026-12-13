# seeleveladvisory.com

Static website for See Level Advisory. Plain HTML/CSS/JS, no build step.

- Pages: `index.html`, `about/`, `expertise/`, `career-advice/`, `contact/`, `thanks/`, `404.html`
- Styles and scripts: `assets/style.css`, `assets/main.js`
- Forms post to FormSubmit (formsubmit.co), which emails each submission to seesee@seeleveladvisory.com. The first submission sends a one-time activation email to that inbox.
- Chinese translation: Weglot script in each page's `<head>` (existing Weglot project).
- Deploy: every push to `main` runs `.github/workflows/deploy.yml`, which rsyncs the site to the droplet. Needs repo secrets `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_KEY`, `KNOWN_HOSTS`.
- Server config: `deploy/nginx.conf`.

Preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
