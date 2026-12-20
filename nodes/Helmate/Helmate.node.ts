import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const BASE = 'https://app.helmate.ai';

export class Helmate implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Helmate',
		name: 'helmate',
		icon: { light: 'file:helmate.svg', dark: 'file:helmate.dark.svg' },
		group: ['transform'],
		version: 1,
		usableAsTool: true,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Construction management for small contractors',
		defaults: { name: 'Helmate' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'helmateApi', required: true }],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Account', value: 'account' },
					{ name: 'Project', value: 'project' },
					{ name: 'Expense', value: 'expense' },
					{ name: 'Work Diary', value: 'workDiary' },
				],
				default: 'project',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['account'] } },
				options: [{ name: 'Get Me', value: 'getMe', action: 'Validate API key' }],
				default: 'getMe',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['project'] } },
				options: [{ name: 'List', value: 'list', action: 'List projects' }],
				default: 'list',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['expense'] } },
				options: [
					{ name: 'Create', value: 'create', action: 'Create an expense' },
					{ name: 'List', value: 'list', action: 'List expenses' },
				],
				default: 'create',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['workDiary'] } },
				options: [
					{ name: 'Create', value: 'create', action: 'Create a work diary' },
					{ name: 'List', value: 'list', action: 'List work diaries' },
				],
				default: 'create',
			},
			{
				displayName: 'Project ID',
				name: 'projectId',
				type: 'string',
				required: true,
				default: '',
				displayOptions: { show: { resource: ['expense', 'workDiary'] } },
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 100 },
				default: 50,
				description: 'Max number of results to return',
				displayOptions: {
					show: { resource: ['expense', 'workDiary'], operation: ['list'] },
				},
			},
			{
				displayName: 'Amount',
				name: 'amount',
				type: 'number',
				required: true,
				default: 0,
				displayOptions: { show: { resource: ['expense'], operation: ['create'] } },
			},
			{
				displayName: 'Description',
				name: 'description',
				type: 'string',
				default: '',
				displayOptions: { show: { resource: ['expense'], operation: ['create'] } },
			},
			{
				displayName: 'Date',
				name: 'date',
				type: 'string',
				default: '',
				placeholder: 'YYYY-MM-DD',
				displayOptions: {
					show: { resource: ['expense', 'workDiary'], operation: ['create'] },
				},
			},
			{
				displayName: 'Vendor Name',
				name: 'vendorName',
				type: 'string',
				default: '',
				displayOptions: { show: { resource: ['expense'], operation: ['create'] } },
			},
			{
				displayName: 'Notes',
				name: 'notes',
				type: 'string',
				typeOptions: { rows: 3 },
				default: '',
				displayOptions: { show: { resource: ['workDiary'], operation: ['create'] } },
			},
			{
				displayName: 'Location',
				name: 'location',
				type: 'string',
				default: '',
				displayOptions: { show: { resource: ['workDiary'], operation: ['create'] } },
			},
			{
				displayName: 'Weather',
				name: 'weather',
				type: 'string',
				default: '',
				displayOptions: { show: { resource: ['workDiary'], operation: ['create'] } },
			},
			{
				displayName: 'Workers',
				name: 'workers',
				type: 'string',
				default: '',
				displayOptions: { show: { resource: ['workDiary'], operation: ['create'] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			const resource = this.getNodeParameter('resource', i) as string;
			const operation = this.getNodeParameter('operation', i) as string;

			try {
				let response: unknown;
				if (resource === 'account' && operation === 'getMe') {
					response = await this.helpers.httpRequestWithAuthentication.call(this, 'helmateApi', {
						method: 'GET',
						url: `${BASE}/api/v1/me`,
						json: true,
					});
				} else if (resource === 'project' && operation === 'list') {
					const body = (await this.helpers.httpRequestWithAuthentication.call(this, 'helmateApi', {
						method: 'GET',
						url: `${BASE}/api/v1/projects`,
						json: true,
					})) as { projects?: INodeExecutionData['json'][] };
					const projects = body.projects || [];
					returnData.push(...projects.map((project) => ({ json: project, pairedItem: { item: i } })));
					continue;
				} else if (resource === 'expense' && operation === 'list') {
					const projectId = this.getNodeParameter('projectId', i) as string;
					const limit = this.getNodeParameter('limit', i) as number;
					const body = (await this.helpers.httpRequestWithAuthentication.call(this, 'helmateApi', {
						method: 'GET',
						url: `${BASE}/api/v1/projects/${projectId}/expenses`,
						qs: { limit },
						json: true,
					})) as { expenses?: INodeExecutionData['json'][] };
					const expenses = body.expenses || [];
					returnData.push(...expenses.map((expense) => ({ json: expense, pairedItem: { item: i } })));
					continue;
				} else if (resource === 'expense' && operation === 'create') {
					const projectId = this.getNodeParameter('projectId', i) as string;
					const amount = this.getNodeParameter('amount', i) as number;
					const description = this.getNodeParameter('description', i) as string;
					const date = this.getNodeParameter('date', i) as string;
					const vendorName = this.getNodeParameter('vendorName', i) as string;
					const body: Record<string, unknown> = { amount };
					if (description) body.description = description;
					if (date) body.date = date;
					if (vendorName) body.vendorName = vendorName;
					response = await this.helpers.httpRequestWithAuthentication.call(this, 'helmateApi', {
						method: 'POST',
						url: `${BASE}/api/v1/projects/${projectId}/expenses`,
						body,
						json: true,
					});
				} else if (resource === 'workDiary' && operation === 'list') {
					const projectId = this.getNodeParameter('projectId', i) as string;
					const limit = this.getNodeParameter('limit', i) as number;
					const body = (await this.helpers.httpRequestWithAuthentication.call(this, 'helmateApi', {
						method: 'GET',
						url: `${BASE}/api/v1/projects/${projectId}/work-diaries`,
						qs: { limit },
						json: true,
					})) as { workDiaries?: INodeExecutionData['json'][] };
					const diaries = body.workDiaries || [];
					returnData.push(...diaries.map((diary) => ({ json: diary, pairedItem: { item: i } })));
					continue;
				} else if (resource === 'workDiary' && operation === 'create') {
					const projectId = this.getNodeParameter('projectId', i) as string;
					const notes = this.getNodeParameter('notes', i) as string;
					const date = this.getNodeParameter('date', i) as string;
					const location = this.getNodeParameter('location', i) as string;
					const weather = this.getNodeParameter('weather', i) as string;
					const workers = this.getNodeParameter('workers', i) as string;
					const body: Record<string, unknown> = {};
					if (notes) body.notes = notes;
					if (date) body.date = date;
					if (location) body.location = location;
					if (weather) body.weather = weather;
					if (workers) body.workers = workers;
					response = await this.helpers.httpRequestWithAuthentication.call(this, 'helmateApi', {
						method: 'POST',
						url: `${BASE}/api/v1/projects/${projectId}/work-diaries`,
						body,
						json: true,
					});
				} else {
					throw new NodeOperationError(this.getNode(), `Unsupported combination: ${resource}/${operation}`, {
						itemIndex: i,
					});
				}
				returnData.push({ json: response as INodeExecutionData['json'], pairedItem: { item: i } });
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: error instanceof Error ? error.message : String(error) },
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject);
			}
		}

		return [returnData];
	}
}
