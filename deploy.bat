@echo off
echo Installing gh-pages...
npm install gh-pages --save-dev

echo Initializing git...
git init
git remote remove origin 2>nul
git remote add origin https://github.com/syedtwasti/Pakistan-Terrain-Mobility-Modelling.git

echo Committing code...
git add .
git commit -m "Deploy to GitHub Pages"
git branch -M main

echo Pushing to main branch...
git push -u origin main

echo Deploying to GitHub Pages...
npm run deploy

echo Deployment complete!
pause
