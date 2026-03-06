# GitHub Actions Auto-Deploy Setup

This GitHub Actions workflow automatically deploys your bot to Railway whenever you push code to the `main` branch.

## Setup Instructions:

### 1. Get Your Railway Token
- Go to [railway.app/account/tokens](https://railway.app/account/tokens)
- Create a new API token
- Copy it

### 2. Add Secret to GitHub
- Go to your GitHub repo → **Settings** → **Secrets and variables** → **Actions**
- Click **New repository secret**
- Name: `RAILWAY_TOKEN`
- Value: Paste your Railway token
- Save

### 3. Push Code
```bash
git push origin main
```

### 4. Watch Auto-Deploy
- Go to GitHub repo → **Actions** tab
- Click the latest workflow run to see deployment logs
- Once green ✅, your bot is live on Railway

## How It Works:
- Any `git push` to `main` triggers the workflow
- Railway deploys your latest code automatically
- Bot session stays persistent on Railway
- No manual deployment needed ever again

## Quick Commands:
```bash
# Make code changes locally
echo "// new feature" >> src/commands/newcmd.js

# Commit & push
git add .
git commit -m "Add new command"
git push origin main

# (Auto-deploys now!)
```

Enjoy hands-free deployment! 🚀
