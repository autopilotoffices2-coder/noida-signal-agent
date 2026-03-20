module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const TOKEN = process.env.APIFY_TOKEN;
  if (!TOKEN) {
    return res.status(500).json({ error: 'APIFY_TOKEN not set' });
  }

  const path = req.query.path || '';
  const url = `https://api.apify.com/v2/${path}?token=${TOKEN}`;

  try {
    const upstream = await fetch(url, {
      method: req.method,
      headers: { 'Content-Type': 'application/json' },
      body: req.method === 'POST' ? JSON.stringify(req.body) : undefined,
    });
    const data = await upstream.json();
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
```

**Step 2** — Commit the change. Vercel auto-redeploys in 30 seconds.

Then visit:
```
noida-signal-agent.vercel.app/api/apify-proxy?path=webhooks
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
