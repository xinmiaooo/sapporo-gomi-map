import { McpServer, WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { findArea, getCollections, listAreas, listCategories } from './tools';

const isoDate = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/)
	.describe('YYYY-MM-DD (Asia/Tokyo)');

type ToolResult = { content: { type: 'text'; text: string }[]; isError?: boolean };

function run(fn: () => unknown): ToolResult {
	try {
		return { content: [{ type: 'text', text: JSON.stringify(fn(), null, 2) }] };
	} catch (e) {
		return { content: [{ type: 'text', text: (e as Error).message }], isError: true };
	}
}

export function createMcpServer(): McpServer {
	const server = new McpServer({ name: 'sapporo-gomi-map', version: '0.1.0' });
	const readOnly = { readOnlyHint: true, openWorldHint: false } as const;

	server.registerTool(
		'find_area',
		{
			title: '地点からごみ収集地区を探す',
			description:
				'札幌市内の緯度経度から家庭ごみ収集地区（例: chuo-1 = 中央区1）を返す。丁目が複数地区に分かれる場合は候補をすべて返す。',
			inputSchema: z.object({
				lat: z.number().min(-90).max(90),
				lng: z.number().min(-180).max(180)
			}),
			annotations: readOnly
		},
		({ lat, lng }) => run(() => findArea({ lat, lng }))
	);

	server.registerTool(
		'get_collections',
		{
			title: 'ごみ収集日を取得する',
			description:
				'地区IDと期間を指定して収集日と種別を返す。期間を省略すると今日から14日分。最大366日。',
			inputSchema: z.object({
				area_id: z.string().describe('list_areas / find_area が返す地区ID（例: chuo-1）'),
				from: isoDate.optional(),
				to: isoDate.optional()
			}),
			annotations: readOnly
		},
		(input) => run(() => getCollections(input))
	);

	server.registerTool(
		'list_areas',
		{
			title: '収集地区の一覧',
			description: '札幌市の家庭ごみ収集地区（46地区）の一覧。',
			inputSchema: z.object({}),
			annotations: readOnly
		},
		() => run(listAreas)
	);

	server.registerTool(
		'list_categories',
		{
			title: 'ごみ種別の一覧',
			description: '収集されるごみ種別の一覧。',
			inputSchema: z.object({}),
			annotations: readOnly
		},
		() => run(listCategories)
	);

	return server;
}

/** Stateless Streamable HTTP: a fresh server and transport per request. */
export async function handleMcpRequest(request: Request): Promise<Response> {
	const server = createMcpServer();
	const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined });
	await server.connect(transport);
	return transport.handleRequest(request);
}
