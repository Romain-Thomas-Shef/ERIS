# CLAUDE.md

Website for **Project ERIS: Evaluating RSE Impact and Scope**, a DisCouRSE Round 2 pilot project (Oct 2026 – Sep 2027) led from the University of Sheffield. Its first job is to support the ERIS workshop 2026 (14–15 December 2026, University of Sheffield).

Live site: https://romain-thomas-shef.github.io/ERIS/

## Commands

```sh
bundle install
bundle exec jekyll build    # check the site builds
bundle exec jekyll serve    # preview at http://localhost:4000/ERIS/
```

## Structure

- Plain Jekyll 4, no theme and no plugins. Keep it that way unless asked.
- Pages: `index.md`, `approach.md`, `workshop.md`, `team.md`
- Top bar menu: `_data/navigation.yml`; site title text: `_includes/header.html`
- Team members: `_data/team.yml` (an optional `email:` field shows on the card)
- Styles: `assets/css/style.css`; colours are CSS variables at the top of the file
- Favicon: `assets/favicon.svg`
- `baseurl` is `/ERIS`; always build links with `relative_url`
- Deploy: `.github/workflows/pages.yml` publishes to GitHub Pages on every push to `main`

## Working rules

- Make changes locally, then run `bundle exec jekyll build` to check them.
- Every change goes through a pull request: never commit or push directly to `main`. Work on a new branch, push it, and open a PR with `gh pr create`.
- Commit, push and open PRs only when asked. Never merge a PR yourself.
- Merging to `main` deploys the site: after a merge, watch the Pages deploy and check the live page.
- The repo is public. Never commit `Discourse_proposal_ERIS.pdf` (it is in `.gitignore`), and never add personal details (emails, budget, EDIA data) unless asked.
- Content must come from the proposal or from the user: don't invent dates, times, venues or names; use "TBC".
- Times use the 24-hour clock (e.g. 11:00 – 13:00). Dates: "14 December 2026"; 14 Dec 2026 is a Monday.
