# Xelora

## Game catalog

The homepage shows 32 searchable game links. Each card uses a themed icon tile and opens its game in a new tab.
The homepage keeps the catalog hidden. Use the header’s **Games** dropdown to open `/games` with the searchable catalog in a new tab. Game launch routes use `/games/<game-slug>` (for example, `https://realcooperk.github.io/xelora/games/slope`). The Node server serves the homepage for these paths, and the page embeds the selected game with a fullscreen control.
The included GitHub Actions workflow deploys the static site on pushes to `main` or `master`. In the repository, open **Settings → Pages** and set the build source to **GitHub Actions**. The first deployment is required before the Pages URL becomes available.
`404.html` restores game routes on GitHub Pages, including project sites hosted below `/<repository-name>/`. The site adjusts its asset and navigation URLs to that project path.

The GitHub Pages workflow publishes `index.html`, `config.js`, `404.html`, and the two image assets. It does not run the Node server; bug reports continue to use the configured Supabase Edge Function.

## Site configuration

Edit `config.js` to change the site name/version, Discord invite, report endpoint and publishable key, logos, default game host, or game catalog. Branding is fixed to Xelora or the configured Classroom title. The site version is included with submitted bug reports but is not shown on the page. When changing the version, also update `DEFAULT_SITE_VERSION` in the Edge Function and the fallback in `server.js`. Never put a Discord webhook URL or other secret in this public file.

## Bug reports

The public report form sends the report text and time on the current page to the `bug-reports` Supabase Edge Function. On submission, the function adds a best-effort client IP from the proxy headers, identifies the browser from the request's user-agent, and adds the server-side UTC submission time. The form discloses these details before submission.

The function source is in `supabase/functions/bug-reports/index.ts`. After changing it, update and redeploy the function in the Supabase Dashboard. Keep `DISCORD_WEBHOOK_URL` in the function's Supabase Secrets; never put the Discord webhook URL in browser code.

## Run the Node server locally

Use Node.js 18.18 or newer. Set `DISCORD_WEBHOOK_URL` in the server environment, then run:

```powershell
$env:DISCORD_WEBHOOK_URL = 'paste a newly generated Discord webhook URL here'
npm start
```

Open <http://localhost:3000>. Configure the same environment variable in your hosting provider when deploying. The webhook URL is used only by the server and is never sent to the browser.

If a webhook URL has been shared in chat or published anywhere, revoke it and create a replacement before configuring the server.

Bug reports are limited to 2,000 characters, and each client address is rate-limited to five reports per ten minutes.
