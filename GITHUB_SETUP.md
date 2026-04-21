# GitHub Setup

This project is ready to upload to GitHub. The code, CI workflow, backend, and local database setup are already in place.

## 0. Confirm your Git identity

Before the first commit, make sure your Git name and email are correct:

```powershell
git config --global user.name "NajiaBathool"
git config --global user.email "najiabathool@gmail.com"
```

If you want to use a different email for GitHub commits, replace it with your preferred one.

## 1. Create a repository on GitHub

Create a new empty repository on GitHub, for example:

- `student-portfolio`

Do not add a README, `.gitignore`, or license on GitHub if you want to push this folder as-is.

## 2. Connect your local repository

From the parent folder:

```powershell
cd "C:\Users\Admin\Documents\New project"
git add "Student Portfolio"
git commit -m "Add full-stack student portfolio project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/student-portfolio.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your real GitHub username.

## 3. Confirm GitHub Actions

After pushing:

1. Open the repository on GitHub.
2. Go to the `Actions` tab.
3. Confirm the `CI` workflow runs successfully.
4. If you later deploy the full-stack version with PostgreSQL, add `DATABASE_URL` in your host's environment settings.

## 4. Choose deployment

- For front-end only: use GitHub Pages or Netlify.
- For full-stack hosting: use Render, Railway, or another Node.js host.

## 5. Optional next steps

- Add a real resume file
- Replace any sample text you still want to personalize
- Add your final production URL to metadata files after deployment
