# almahri.dev

Built with Hugo Extended 0.162.1. Run these commands from the repository root.

## Preview

```sh
hugo server -D
```

Open the URL Hugo prints. Drafts are visible locally with `-D`. Set `draft: false` when a page is ready and check that its date has passed in UTC.

## Write a post

```sh
hugo new content devlogs/my-post/index.md
```

Edit `content/devlogs/my-post/index.md`. The folder name becomes the URL. Set the title and category in the header, then write Markdown below the second `---`. The homepage lists the newest five posts. The archive lists them all.

## Add a project

```sh
hugo new content projects/my-tool/index.md
```

Set the title, description, and optional repo URL. Lower weights appear first. The description appears on the homepage. Put project details below the header. The optional sketch field selects a drawing (1 for digon, 2 for ben, 3 for quert). Leave it out for text-only pages. Add an optional `post: /devlogs/my-post/` field for a related article link.

## Illustrate a post or project

Save a PNG, JPEG, WebP or SVG beside the Markdown file. Give the image its own paragraph with blank lines above and below.

```md
![Two arcs joining opposite poles](sketch.png "Two arcs enclose a digon.")
```

The square brackets contain accessible alternative text. The quoted caption is optional. The site numbers standalone images, themes ink on white or transparent backgrounds, and lets readers switch to the original or enlarge it. Use a local file for theming. The local drawing preview is temporary. Save the file and add its Markdown link to keep it.

## Site settings

Edit the intro in `content/_index.md` and the social URLs in `hugo.toml`. Templates live under `layouts/`. The stylesheet, browser code, font and license live under `static/`.

## Optional presence

The cursor eye and ASCII identity work on a static host. Find the ASCII identity under Colophon. For live visitors, start `node presence.cjs` in another terminal. Then run the following in PowerShell.

```powershell
$env:HUGO_PARAMS_PRESENCEURL = "http://127.0.0.1:4199"
hugo server -D --baseURL http://127.0.0.1:1313/ --bind 127.0.0.1 --port 1313
```

Open http://127.0.0.1:1313/ in two browser profiles. The service streams avatar codes for visible homepage tabs and deduplicates matching codes. Pointer coordinates stay local. Avatar codes persist in browser storage. The server holds connections in memory. Disable request path logging on the host to avoid retaining codes.

GitHub Pages serves static files. For public presence, host one Node service separately behind HTTPS with event streaming and buffering disabled. Set SITE_ORIGIN to https://almahri.dev and configure HOST and PORT as needed. Set presenceURL in hugo.toml to the service origin without a trailing slash. Leave it empty to hide live presence.

## Build

```sh
hugo --gc --minify --panicOnWarning
```

The output is in `public/`. The Pages workflow deploys pushes to main. Changes on rebuild stay off the live site.
