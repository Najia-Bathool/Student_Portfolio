# Student Portfolio Website

This is a responsive student portfolio website built with HTML, CSS, JavaScript, a Node.js backend, and a database layer that supports SQLite locally and PostgreSQL for hosted deployment.

## Files

- `index.html` - page structure and content
- `404.html` - fallback page for static hosting
- `styles.css` - layout, colors, responsiveness, and animations
- `script.js` - mobile menu, project filters, backend contact form behavior, and scroll reveal effects
- `server.js` - local web server and backend API
- `db/init.sql` - SQLite schema for storing contact messages
- `tests/server.test.js` - backend API tests
- `scripts/lint.js` - simple project validation checks
- `.github/workflows/ci.yml` - GitHub Actions CI workflow
- `WORKFLOW.md` - coverage of the workflow shown in the reference image
- `GITHUB_SETUP.md` - steps to publish this project to GitHub
- `Procfile` and `render.yaml` - quick deployment helpers for Node.js hosts
- `resume.txt` - sample downloadable resume content
- `netlify.toml` - optional static hosting config for Netlify
- `robots.txt` and `sitemap.xml` - basic search engine and crawler support
- `manifest.webmanifest` - basic installable web app metadata
- `LICENSE` - MIT license for sharing the project
- `.editorconfig` - consistent formatting defaults across editors
- `CONTRIBUTING.md` - basic contribution and editing guidelines
- `DEPLOYMENT.md` - quick deployment steps for static hosting
- `CUSTOMIZE.md` - checklist for replacing the sample portfolio content

## How to Run

For the complete project workflow, run:

`node --experimental-sqlite server.js`

Then visit `http://127.0.0.1:8000`.

You can still open `index.html` directly in a browser for a front-end-only preview.

For one-click local preview, run `launch-local.bat`.

On Windows PowerShell, you can also run `launch-local.ps1`.

## What the Site Includes

- Hero section with headline and stats
- About section
- Profile spotlight section
- Skills section
- Project cards with category filters
- Featured project highlight
- Achievements section
- Education section
- Timeline section
- Testimonials section
- Contact section with backend-connected form

## Backend Features

- `GET /api/health` verifies that the backend and database are running
- `POST /api/contact` stores contact messages in a local SQLite database
- `GET /api/admin/messages` returns stored messages for a simple admin view
- `GET /admin` shows a browser-based admin page for submitted messages
- The server listens on `PORT` and `HOST`, which makes cloud deployment easier
- Set `DATABASE_URL` to switch from SQLite to PostgreSQL in hosted environments
- Set `SITE_URL` to inject the live production URL into metadata and sitemap responses

## Quality Checks

- `node scripts/lint.js`
- `node --experimental-sqlite --test --test-isolation=none tests/*.test.js`

## Customize It

Update the following in `index.html`:

- Name
- Email address
- LinkedIn and GitHub links
- Academic details
- Skills
- Projects
- Achievements
- Testimonials

Update `resume.txt` with your real resume content, or replace it with your own downloadable resume file.

## Notes

- The contact form now saves messages locally when the Node server is running.
- If `DATABASE_URL` is provided, the app expects the `pg` package and uses PostgreSQL instead of SQLite.
- Remote Git hosting, live hosting, domain setup, and FTP still require external accounts and credentials.
