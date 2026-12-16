# Changelog

All notable changes to this project are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/), and the project adheres to
[Semantic Versioning](https://semver.org/). One entry is added on every push,
and the version is bumped to match.

## [1.2.3] - 2026-12-15

### Removed
- The "Rev" cell in the footer's title block, and the script that filled it with the newest
  catalog date. The block now has three cells.

### Added
- `.github/workflows/pages.yml` publishes the site without the repo's own records, which
  `.pagesignore` lists: `VERSION`, `CHANGELOG.md`, `README.md`, `CLAUDE.md`, `BACKLOG.md` and the
  contact form's `apps-script/`. It takes effect once Settings > Pages > Source is "GitHub Actions".

## [1.2.2] - 2026-12-13

### Changed
- The client preview is renamed SWFL Floors, to match the client's new domain,
  and moved from `preview/flooring-collective/` to `preview/swfl-floors/`. It
  has the SWFL Floors logo (header, footer, share image and brand files) and
  the info@swflfloors.com address.
- The preview's quote form now sends to the form script once that has an
  address, with a hidden field that catches bots. Until then it still only
  shows the success message.
- The Work section card, the home page notes and the README use the new name.
  The card has a new thumbnail, `thumbs/swfl-floors.jpg`.

### Added
- A "Who we work with" section in the preview, with eight placeholder partner
  cards and a "Request a pro quote" button.
- A redirect page at `preview/flooring-collective/`. The one at
  `preview/casefloors/` now goes straight to `preview/swfl-floors/`, so the old
  links and the QR code still work.

### Removed
- `thumbs/flooring-collective.jpg`.

## [1.2.1] - 2026-12-01

### Changed
- The home page no longer says every brand in the Work section is made up. The
  intro, the Work section note, the "Are the businesses real?" answer and the
  footer note now say that The Flooring Collective is a client project, shown
  with permission, and the rest are samples. The README says the same.

## [1.2.0] - 2026-11-30

### Added
- The Flooring Collective in the portfolio's Work section: a `catalog.json`
  entry that links to `preview/flooring-collective/`, and its card thumbnail
  `thumbs/flooring-collective.jpg`.

## [1.1.1] - 2026-11-30

### Changed
- The client preview moved from `preview/casefloors/` to
  `preview/flooring-collective/` to match the new name.

### Added
- A redirect page at `preview/casefloors/`, so the old link still works.

## [1.1.0] - 2026-11-30

### Changed
- Client preview at `preview/casefloors/` is renamed to The Flooring Collective,
  with the new plank-tile logo (header, footer, favicon, touch icon, share image).
- The about photo's alt text now describes the photo.

### Added
- `preview/casefloors/brand/`: logo files (SVG, PNG and editable VectorCraft
  files for light and dark backgrounds) and the tile icon at 32, 180 and 512 px.
- `VERSION` and this changelog.

### Removed
- The old CASE logo files and four unused CASE graphics from the preview.

## [1.0.0] - 2026-11-30

### Added
- Unlisted client preview at `preview/casefloors/`: quote form and gallery up
  front, normal scrolling, hover arrows on each floor's photos. Marked noindex,
  with a preview banner.
