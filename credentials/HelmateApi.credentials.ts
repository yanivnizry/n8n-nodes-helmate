import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class HelmateApi implements ICredentialType {
	name = 'helmateApi';
	displayName = 'Helmate API';
	icon: Icon = { light: 'file:helmate.svg', dark: 'file:helmate.dark.svg' };
	documentationUrl = 'https://helmate.ai/en/api';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Create a key in Helmate: Profile → API keys. Starts with `hlm_`. Docs: https://helmate.ai/en/api',
		},
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
				Accept: 'application/json',
			},
		},
	};
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://app.helmate.ai',
			url: '/api/v1/me',
		},
	};
}
