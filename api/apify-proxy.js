const https = require('https');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const TOKEN = process.env.APIFY_TOKEN;
  if (!TOKEN) return res.status(500).json({ error: 'APIFY_TOKEN not set' });

  const path = req.query.path || 'webhooks';
  const apifyUrl = `https://api.apify.com/v2/${path}?token=${TOKEN}`;

  return new Promise((resolve) => {
    const options = {
      method: req.method,
      headers: { 'Content-Type': 'application/json' }
    };

    const request = https.request(apifyUrl, options, (response) => {
      let data = '';
      response.on('data', chunk => data += chunk);
      response.on('end', () => {
        try {
          res.status(response.statusCode).json(JSON.parse(data));
        } catch(e) {
          res.status(response.statusCode).send(data);
        }
        resolve();
      });
    });

    request.on('error', (err) => {
      res.status(500).json({ error: err.message });
      resolve();
    });

    if (req.method === 'POST' && req.body) {
      request.write(JSON.stringify(req.body));
    }

    request.end();
  });
}
