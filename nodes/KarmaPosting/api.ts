import type {
	IDataObject,
	ILoadOptionsFunctions,
	INodePropertyOptions,
	IPollFunctions,
} from 'n8n-workflow';

export const API_URL = 'https://app.karmaposting.com/api/v1';

const NAMES: Record<string, string> = {
	instagram: 'Instagram',
	facebook: 'Facebook',
	tiktok: 'TikTok',
	linkedin: 'LinkedIn',
	youtube: 'YouTube',
	threads: 'Threads',
	google_business: 'Google Business Profile',
	pinterest: 'Pinterest',
};

export async function karmaGet(
	this: ILoadOptionsFunctions | IPollFunctions,
	path: string,
	qs: IDataObject = {},
): Promise<IDataObject> {
	return (await this.helpers.httpRequestWithAuthentication.call(this, 'karmaPostingApi', {
		method: 'GET',
		url: `${API_URL}${path}`,
		qs,
		json: true,
	})) as IDataObject;
}

/** The networks connected in KARMA, for the «Networks» list. */
export async function getNetworks(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
	const brand = await karmaGet.call(this, '/me');
	return (brand.connected_platforms as string[]).map((value) => ({
		name: NAMES[value] ?? value,
		value,
	}));
}
