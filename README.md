# Xelora

## Run locally

Use Node.js 18.18 or newer. Set `DISCORD_WEBHOOK_URL` in the server environment, then run:

```powershell
$env:DISCORD_WEBHOOK_URL = 'paste a newly generated Discord webhook URL here'
npm start
```

Open <http://localhost:3000>. Configure the same environment variable in your hosting provider when deploying. The webhook URL is used only by the server and is never sent to the browser.

If a webhook URL has been shared in chat or published anywhere, revoke it and create a replacement before configuring the server.

Bug reports are limited to 2,000 characters, and each client address is rate-limited to five reports per ten minutes.
