# Project ERIS website

Website for **Project ERIS: Evaluating RSE Impact and Scope**, a DisCouRSE Round 2 pilot project.

## Run locally

```sh
bundle install
bundle exec jekyll serve
```

Then open http://localhost:4000/ERIS/.

## Editing

- Pages: `index.md`, `approach.md`, `workshop.md`, `team.md`
- Navigation: `_data/navigation.yml`
- Team members: `_data/team.yml`
- Styles: `assets/css/style.css`

## Deployment

`.github/workflows/pages.yml` builds the site and deploys it to GitHub Pages on every push to `main`.
In the repository settings, set **Pages → Source** to **GitHub Actions**.
