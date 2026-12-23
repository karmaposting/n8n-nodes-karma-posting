const { after, before, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mock = require('./mock-api.cjs');
const { KarmaPostingTrigger } = require('../dist/nodes/KarmaPosting/KarmaPostingTrigger.node.js');
const { KarmaPosting } = require('../dist/nodes/KarmaPosting/KarmaPosting.node.js');

let api;
before(async () => { api = await mock.start(); });
after(() => api.close());

/** The part of n8n's helpers the nodes use, pointed at the local copy of the API. */
const context = (memory, mode = 'trigger') => ({
	getMode: () => mode,
	getWorkflowStaticData: () => memory,
	helpers: {
		returnJsonArray: (items) => items.map((json) => ({ json })),
		async httpRequestWithAuthentication(credential, { url, qs }) {
			assert.equal(credential, 'karmaPostingApi');
			assert.ok(url.startsWith('https://app.karmaposting.com/api/v1/'));
			const response = await fetch(url.replace('https://app.karmaposting.com/api/v1', api.base) + '?' + new URLSearchParams(qs), { headers: { authorization: `Bearer ${mock.KEY}` } });
			return response.json();
		},
	},
});
const poll = async (memory, mode) => (await new KarmaPostingTrigger().poll.call(context(memory, mode)))?.[0].map((item) => item.json.id) ?? null;

describe('trigger', () => {
	it('stays silent about old posts, then gives every new one once, oldest first', async () => {
		const memory = {};
		assert.equal(await poll(memory), null);
		assert.equal(await poll(memory), null);
		api.state.published.unshift(api.post('v4', '2026-12-23T11:00:00+00:00'), api.post('v3', '2026-12-23T10:00:00+00:00'));
		assert.deepEqual(await poll(memory), ['v3', 'v4']);
		api.state.published.unshift(api.post('v5', '2026-12-23T11:00:00+00:00'));
		assert.deepEqual(await poll(memory), ['v5']);
		assert.equal(await poll(memory), null);
	});
	it('gives the very first post of a brand that had none', async () => {
		const memory = {};
		const all = api.state.published;
		api.state.published = [];
		assert.equal(await poll(memory), null);
		api.state.published = all.slice(-1);
		assert.deepEqual(await poll(memory), ['v1']);
		api.state.published = all;
	});
	it('a test run shows the newest post', async () => {
		assert.deepEqual(await poll({}, 'manual'), ['v5']);
	});
});

describe('node', () => {
	it('fills the list with the connected networks', async () => {
		assert.deepEqual(await new KarmaPosting().methods.loadOptions.getNetworks.call(context({})), [{ name: 'Facebook', value: 'facebook' }, { name: 'Google Business Profile', value: 'google_business' }]);
	});
});
