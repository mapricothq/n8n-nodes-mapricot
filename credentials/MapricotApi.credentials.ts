import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class MapricotApi implements ICredentialType {
	name = 'mapricotApi';
	displayName = 'Mapricot API';
	icon = { light: 'file:../nodes/Mapricot/mapricot.svg', dark: 'file:../nodes/Mapricot/mapricot.dark.svg' } as const;
	documentationUrl = 'https://mapricot.com/docs/api-keys/';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'A Mapricot server key with the Geocoding scope',
		},
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: { Authorization: '=Bearer {{$credentials.apiKey}}' },
		},
	};
	test: ICredentialTestRequest = {
		request: { baseURL: 'https://api.mapricot.com', url: '/account', method: 'GET' },
	};
}
