import {
	NodeConnectionTypes,
	type IDataObject,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type IPollFunctions,
} from 'n8n-workflow';
import { karmaGet } from './api';

const publishedAt = (post: IDataObject) => Date.parse(String(post.published_at));

export class KarmaPostingTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'KARMA Posting Trigger',
		name: 'karmaPostingTrigger',
		icon: { light: 'file:../../icons/karma.svg', dark: 'file:../../icons/karma.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: 'New published post',
		description: 'Starts the workflow when KARMA Posting publishes a post',
		defaults: { name: 'KARMA Posting Trigger' },
		polling: true,
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'karmaPostingApi', required: true }],
		properties: [
			{
				displayName: 'Event',
				name: 'event',
				type: 'options',
				noDataExpression: true,
				options: [{ name: 'New Published Post', value: 'publishedPost' }],
				default: 'publishedPost',
			},
		],
	};

	async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
		const posts = (await karmaGet.call(this, '/posts', { status: 'published', limit: 100 }))
			.posts as IDataObject[];
		if (this.getMode() === 'manual') {
			return posts.length ? [this.helpers.returnJsonArray(posts.slice(0, 1))] : null;
		}

		// Remembered between checks: the newest moment of publishing and the posts already seen.
		const memory = this.getWorkflowStaticData('node') as { newest?: number; seen?: string[] };
		const { newest, seen = [] } = memory;
		memory.newest = Math.max(newest ?? 0, ...posts.map(publishedAt));
		memory.seen = posts.map((post) => String(post.id));
		if (newest === undefined) return null;

		const fresh = posts.filter(
			(post) => publishedAt(post) >= newest && !seen.includes(String(post.id)),
		);
		return fresh.length ? [this.helpers.returnJsonArray(fresh.reverse())] : null;
	}
}
