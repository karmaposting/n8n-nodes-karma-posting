// A local copy of the KARMA API contract (/api/v1) for the tests.
const http = require('node:http');
const KEY = 'kp_' + 'a'.repeat(43);
const ID = 'dddddddd-dddd-4ddd-8ddd-dddddddddddd';
const post = (id, published) => ({ id, post_id: ID, platform: 'facebook', status: 'published', text: 'Text ' + id, hashtags: ['#menu'], scheduled_for: null, published_at: published, link: 'https://facebook.com/' + id, url: 'https://app.karmaposting.com/app/drafts/' + ID });

function start() {
	const state = { published: [post('v2', '2026-12-22T10:00:00.123456+00:00'), post('v1', '2026-12-20T10:00:00+00:00')], calls: [] };
	const server = http.createServer(async (req, res) => {
		let raw = '';
		for await (const chunk of req) raw += chunk;
		const url = new URL(req.url, 'http://mock');
		const body = raw ? JSON.parse(raw) : undefined;
		state.calls.push({ method: req.method, path: url.pathname, query: Object.fromEntries(url.searchParams), body });
		const send = (status, value) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(value)); };
		if (req.headers.authorization !== 'Bearer ' + KEY) return send(401, { error: 'unauthorized', message: 'Send a valid KARMA API key: Authorization: Bearer kp_…' });
		const route = req.method + ' ' + url.pathname.replace('/api/v1', '');
		if (route === 'GET /me') return send(200, { id: 'ws', name: 'Resto', timezone: 'Europe/Warsaw', connected_platforms: ['facebook', 'google_business'] });
		if (route === 'GET /posts') {
			for (const key of url.searchParams.keys()) if (!['status', 'from', 'to', 'limit'].includes(key)) return send(400, { error: 'refused', message: 'unknown ' + key });
			for (const key of ['from', 'to']) { const value = url.searchParams.get(key); if (value !== null && !/^\d{4}-\d{2}-\d{2}$/.test(value)) return send(400, { error: 'refused', message: key + ': from and to are days: YYYY-MM-DD' }); }
			return send(200, { posts: state.published.slice(0, Number(url.searchParams.get('limit') ?? 50)) });
		}
		if (route === 'POST /posts') {
			if (!body?.text?.trim() || !Array.isArray(body.platforms) || !body.platforms.length) return send(400, { error: 'refused', message: 'text: Required' });
			if (body.platforms.includes('tiktok')) return send(400, { error: 'refused', message: 'Connect TikTok first.' });
			return send(201, { id: ID, status: 'draft', url: 'https://app.karmaposting.com/app/drafts/' + ID });
		}
		if (route === 'GET /posts/' + ID) return send(200, { id: ID, status: 'published', url: 'https://app.karmaposting.com/app/drafts/' + ID, versions: [{ platform: 'facebook', text: 'Hello', hashtags: [], status: 'published', link: 'https://facebook.com/v2', scheduled_for: null }] });
		return send(404, { error: 'refused', message: 'There is no such post in this brand.' });
	});
	return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve({ base: `http://127.0.0.1:${server.address().port}/api/v1`, state, post, close: () => server.close() })));
}
module.exports = { start, KEY, ID };
