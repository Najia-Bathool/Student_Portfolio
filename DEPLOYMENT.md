# Deployment Guide

This portfolio supports both a static preview and a full-stack deployment.

## GitHub Pages

Use this only for the front-end preview. GitHub Pages will not run the Node.js backend or SQLite database.

1. Create a new GitHub repository.
2. Upload the contents of this `Student Portfolio` folder.
3. In the repository settings, open `Pages`.
4. Set the source to the main branch and root folder.
5. Save the settings and wait for the site to publish.

## Netlify

1. Create a new site from a Git repository or drag and drop this folder into Netlify.
2. If using the repository flow, keep the publish directory as the project root.
3. Deploy the site for a front-end-only preview.

## Full Stack Hosting

To publish the complete version of this project:

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Deploy it to a Node.js-compatible host such as Render, Railway, or a VPS.
3. Start the app with `node --experimental-sqlite server.js`.
4. Point your domain or subdomain to the deployed host.
5. If your host uses manual file uploads, use the FTP details provided by that host.
6. For a more durable hosted setup, provide a `DATABASE_URL` environment variable so the app uses PostgreSQL instead of local SQLite.
7. Set `SITE_URL` to your live domain so metadata, canonical tags, and sitemap entries use the production URL.

### Render

This repository now includes `render.yaml`, so Render can detect the service settings automatically in many cases.

### Hosts That Use Procfiles

This repository also includes a `Procfile` with the correct start command.

## Before Publishing

- Replace the sample name and email.
- Update LinkedIn and GitHub links.
- Replace `resume.txt` with your real resume file if needed.
- Review `robots.txt`, `sitemap.xml`, and `manifest.webmanifest` if you change the final site URL.
- Confirm that your hosting platform supports Node.js if you want the backend contact form to work.
