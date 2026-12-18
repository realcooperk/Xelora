# Xelora

## Game catalog

The homepage shows 32 searchable game links. Each card uses a themed icon tile and opens its game in a new tab.
Game launch routes use `/xelora/<game-slug>`; the Node server serves the homepage for those paths and the page embeds the selected game.
Static hosts must be configured to rewrite `/xelora/*` requests to `index.html`.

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
