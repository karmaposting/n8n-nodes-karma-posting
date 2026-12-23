import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class KarmaPostingApi implements ICredentialType {
	name = 'karmaPostingApi';

	displayName = 'KARMA Posting API';

	icon: Icon = { light: 'file:../icons/karma.svg', dark: 'file:../icons/karma.dark.svg' };

	documentationUrl = 'https://github.com/karmaposting/n8n-nodes-karma-posting#credentials';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description:
				'Create a key at https://app.karmaposting.com/app/api-keys. One key opens one brand.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { Authorization: '=Bearer {{$credentials.apiKey}}' } },
	};

	test: ICredentialTestRequest = {
		request: { baseURL: 'https://app.karmaposting.com/api/v1', url: '/me' },
	};
}
