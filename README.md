# Velvet Eclipse

A local-first gothic celestial planner and mystery journal.

The grimoire includes a three-spread animated journal, six interactive dossiers, a 12-case monthly mystery archive with a next-month preview, and streak-earned wax-sealed clues. Case previews use the browser's speech synthesis; focus rain and chimes are generated locally with the Web Audio API.

## Live site

Once the **Deploy Velvet Eclipse** GitHub Actions workflow completes, open [Velvet Eclipse on GitHub Pages](https://ariana-punia.github.io/velvet-eclipse/).

## Publish with GitHub Pages (no Node.js installation needed)
1. Create a GitHub repository named `velvet-eclipse`.
2. Upload **the contents of this folder** (not the folder itself) to the repository and commit to `main`.
3. Open repository **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **GitHub Actions**.
5. Open the **Actions** tab and wait for “Deploy Velvet Eclipse” to finish.
6. Your site will be at `https://YOUR-GITHUB-USERNAME.github.io/velvet-eclipse/`.

All planner data is stored in this browser using localStorage. The Vault uses a local PIN gate and lightweight browser-side obfuscation; do not store real or sensitive passwords in this demo.
