import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { API_URL, getNetworks } from './api';

export class KarmaPosting implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'KARMA Posting',
		name: 'karmaPosting',
		icon: { light: 'file:../../icons/karma.svg', dark: 'file:../../icons/karma.dark.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Read social media posts and save post drafts in KARMA Posting',
		defaults: { name: 'KARMA Posting' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'karmaPostingApi', required: true }],
		requestDefaults: {
			baseURL: API_URL,
			headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [{ name: 'Post', value: 'post' }],
				default: 'post',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['post'] } },
				options: [
					{
						name: 'Create Draft',
						value: 'createDraft',
						action: 'Create a draft',
						description:
							'Save a finished text as a draft. You approve it in KARMA before it is published.',
						routing: { request: { method: 'POST', url: '/posts' } },
					},
					{
						name: 'Get',
						value: 'get',
						action: 'Get a post',
						description: 'Get one post with its version for every network',
						routing: {
							request: { method: 'GET', url: '=/posts/{{encodeURIComponent($parameter.postId)}}' },
						},
					},
					{
						name: 'Get Many',
						value: 'getAll',
						action: 'Get many posts',
						description: 'Get posts, one item per network',
						routing: {
							request: { method: 'GET', url: '/posts' },
							output: {
								postReceive: [{ type: 'rootProperty', properties: { property: 'posts' } }],
							},
						},
					},
				],
				default: 'createDraft',
			},
			{
				displayName: 'Text',
				name: 'text',
				type: 'string',
				typeOptions: { rows: 4 },
				required: true,
				default: '',
				displayOptions: { show: { resource: ['post'], operation: ['createDraft'] } },
				description:
					'The finished text of the post, up to 5,000 characters. KARMA keeps it exactly as given.',
				routing: { send: { type: 'body', property: 'text' } },
			},
			{
				displayName: 'Network Names or IDs',
				name: 'platforms',
				type: 'multiOptions',
				required: true,
				default: [],
				typeOptions: { loadOptionsMethod: 'getNetworks' },
				displayOptions: { show: { resource: ['post'], operation: ['createDraft'] } },
				description:
					'The networks connected in KARMA. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
				routing: { send: { type: 'body', property: 'platforms' } },
			},
			{
				displayName: 'Additional Fields',
				name: 'additionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['post'], operation: ['createDraft'] } },
				options: [
					{
						displayName: 'Photo URL',
						name: 'imageUrl',
						type: 'string',
						default: '',
						placeholder: 'https://example.com/photo.jpg',
						description:
							'A direct link to a photo (JPG, PNG or WebP). Instagram, TikTok and Pinterest need a photo.',
						routing: {
							send: { type: 'body', property: 'image_url', value: '={{ $value || undefined }}' },
						},
					},
				],
			},
			{
				displayName: 'Post ID',
				name: 'postId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: { show: { resource: ['post'], operation: ['get'] } },
				description: 'The post_id field of a post, or the ID of a new draft',
			},
			{
				displayName: 'Status',
				name: 'status',
				type: 'options',
				options: [
					{ name: 'All', value: 'all' },
					{ name: 'Failed', value: 'failed' },
					{ name: 'Published', value: 'published' },
					{ name: 'Scheduled', value: 'scheduled' },
					{ name: 'Waiting for Review', value: 'review' },
				],
				required: true,
				default: 'all',
				displayOptions: { show: { resource: ['post'], operation: ['getAll'] } },
				routing: { send: { type: 'query', property: 'status' } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 100 },
				default: 50,
				displayOptions: { show: { resource: ['post'], operation: ['getAll'] } },
				description: 'Max number of results to return',
				routing: { send: { type: 'query', property: 'limit' } },
			},
			{
				displayName: 'Choose Days',
				name: 'chooseDays',
				type: 'boolean',
				required: true,
				default: false,
				displayOptions: { show: { resource: ['post'], operation: ['getAll'] } },
				description: 'Whether to return only the posts of certain days, at most one year',
			},
			{
				displayName: 'First Day',
				name: 'from',
				type: 'string',
				required: true,
				default: '',
				placeholder: '2026-12-01',
				displayOptions: { show: { resource: ['post'], operation: ['getAll'], chooseDays: [true] } },
				description:
					'Year, month and day (UTC). For published posts it is the day of publishing, otherwise the planned day.',
				routing: { send: { type: 'query', property: 'from' } },
			},
			{
				displayName: 'Last Day',
				name: 'to',
				type: 'string',
				required: true,
				default: '',
				placeholder: '2026-12-31',
				displayOptions: { show: { resource: ['post'], operation: ['getAll'], chooseDays: [true] } },
				description: 'Year, month and day (UTC), included',
				routing: { send: { type: 'query', property: 'to' } },
			},
		],
	};

	methods = { loadOptions: { getNetworks } };
}
