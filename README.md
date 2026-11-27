# PREP project page

Static page, no build step, every asset self-hosted (no analytics, no third-party requests).

- `index.html`, `static/css/page.css`, `static/js/page.js`: the page.
- `static/data/*.js`: recordings behind the interactive parts and the tables, generated from the
  paper's runs and LaTeX by `build_data.py` (never edited by hand).
- `static/video`: the short teaser and the narrated video. `static/img`: figures and clip frames.

Preview: `PORT=8791 ./serve.sh` (http://127.0.0.1:8791), or open `index.html`.

Published from the `gh-pages` branch at https://prep.insait.ai (`CNAME`). The `og:image` and `twitter:image` tags hold the full address of `static/img/share.jpg`: link previews need it.

Still to fill in: the paper and code links, and the BibTeX entry once the preprint is out.

Fonts: Bricolage Grotesque and Instrument Sans, SIL Open Font License 1.1.
