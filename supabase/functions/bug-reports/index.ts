const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};
const DEFAULT_SITE_VERSION = "1.0.3";

function jsonResponse(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

function getBrowserName(userAgent: string) {
  if (/Edg\//.test(userAgent)) return "Microsoft Edge";
  if (/OPR\/|Opera/.test(userAgent)) return "Opera";
  if (/Firefox\/|FxiOS\//.test(userAgent)) return "Firefox";
  if (/CriOS\/|Chrome\/|Chromium\//.test(userAgent)) return "Chrome";
  if (/Safari\//.test(userAgent)) return "Safari";
  if (/MSIE |Trident\//.test(userAgent)) return "Internet Explorer";
  return "Unknown";
}

function formatDuration(seconds: number | null) {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) {
    return "Unavailable";
  }
  const totalSeconds = Math.floor(seconds);
  return `${Math.floor(totalSeconds / 60)}m ${totalSeconds % 60}s`;
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed." }, 405);
  }

  const webhook = Deno.env.get("DISCORD_WEBHOOK_URL");
  if (!webhook) {
    return jsonResponse({ error: "Report service is not configured." }, 503);
  }

  let payload: { details?: unknown; timeOnSiteSeconds?: unknown; siteVersion?: unknown };
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON." }, 400);
  }

  const details = typeof payload?.details === "string" ? payload.details.trim() : "";
  if (!details || details.length > 2000) {
    return jsonResponse({ error: "Enter a report between 1 and 2000 characters." }, 400);
  }

  let webhookUrl: URL;
  try {
    webhookUrl = new URL(webhook);
  } catch {
    return jsonResponse({ error: "Report service is misconfigured." }, 503);
  }
  if (
    webhookUrl.protocol !== "https:" ||
    webhookUrl.hostname !== "discord.com" ||
    !/^\/api\/webhooks\/\d+\/[^/]+$/.test(webhookUrl.pathname)
  ) {
    return jsonResponse({ error: "Report service is misconfigured." }, 503);
  }

  const forwardedFor = request.headers.get("x-forwarded-for");
  const ipAddress = (
    forwardedFor?.split(",")[0]?.trim() ||
    request.headers.get("cf-connecting-ip") ||
    "Unavailable"
  ).slice(0, 100);
  const browser = getBrowserName(request.headers.get("user-agent") || "");
  const requestedDuration = payload.timeOnSiteSeconds;
  const timeOnSiteSeconds =
    typeof requestedDuration === "number" && Number.isFinite(requestedDuration)
      ? requestedDuration
      : null;
  const requestedSiteVersion =
    typeof payload.siteVersion === "string" ? payload.siteVersion.trim() : "";
  const siteVersion =
    requestedSiteVersion && requestedSiteVersion.toLowerCase() !== "unknown"
      ? requestedSiteVersion.slice(0, 80)
      : DEFAULT_SITE_VERSION;
  const submittedAt = new Date();

  try {
    const discordResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        allowed_mentions: { parse: [] },
        embeds: [{
          title: "Xelora bug report",
          description: details,
          color: 0x9b59f6,
          timestamp: submittedAt.toISOString(),
          fields: [
            { name: "IP address", value: ipAddress, inline: true },
            { name: "Browser", value: browser, inline: true },
            { name: "Time on page", value: formatDuration(timeOnSiteSeconds), inline: true },
            { name: "Site version", value: siteVersion, inline: true },
            { name: "Submitted at (UTC)", value: submittedAt.toISOString() }
          ]
        }]
      }),
      signal: AbortSignal.timeout(8000)
    });

    if (!discordResponse.ok) {
      console.error(`Discord webhook returned status ${discordResponse.status}.`);
      return jsonResponse({ error: "Discord did not accept the report." }, 502);
    }
  } catch {
    console.error("Discord webhook delivery failed.");
    return jsonResponse({ error: "Could not reach Discord." }, 502);
  }

  return jsonResponse({ ok: true });
});
