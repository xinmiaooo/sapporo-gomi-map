import { describe, expect, it } from 'vitest';
import { handleMcpRequest } from './mcp';

type JsonRpcResponse = {
	jsonrpc: '2.0';
	id: number;
	result?: Record<string, unknown>;
	error?: { code: number; message: string };
};

async function rpc(method: string, params: unknown = {}): Promise<JsonRpcResponse> {
	const res = await handleMcpRequest(
		new Request('http://localhost/mcp', {
			method: 'POST',
			headers: {
				'content-type': 'application/json',
				accept: 'application/json, text/event-stream',
				'mcp-protocol-version': '2025-06-18'
			},
			body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })
		})
	);
	expect(res.status).toBe(200);
	const body = await res.text();
	const payload = res.headers.get('content-type')?.includes('text/event-stream')
		? body
				.split('\n')
				.filter((l) => l.startsWith('data:'))
				.map((l) => l.slice(5).trim())
				.join('')
		: body;
	return JSON.parse(payload) as JsonRpcResponse;
}

type ToolCallResult = { content: { type: string; text: string }[]; isError?: boolean };

async function callTool(name: string, args: Record<string, unknown>): Promise<ToolCallResult> {
	const res = await rpc('tools/call', { name, arguments: args });
	expect(res.error).toBeUndefined();
	return res.result as unknown as ToolCallResult;
}

describe('POST /mcp (stateless Streamable HTTP)', () => {
	it('initializes and advertises the server', async () => {
		const res = await rpc('initialize', {
			protocolVersion: '2025-06-18',
			capabilities: {},
			clientInfo: { name: 'test', version: '0' }
		});
		expect(res.result?.serverInfo).toMatchObject({ name: 'sapporo-gomi-map' });
	});

	it('lists the four read-only tools', async () => {
		const res = await rpc('tools/list');
		const tools = (res.result?.tools ?? []) as { name: string }[];
		expect(tools.map((t) => t.name).sort()).toEqual([
			'find_area',
			'get_collections',
			'list_areas',
			'list_categories'
		]);
	});

	it('get_collections returns collections as JSON text', async () => {
		const result = await callTool('get_collections', {
			area_id: 'chuo-1',
			from: '2026-10-01',
			to: '2026-10-02'
		});
		expect(result.isError).toBeFalsy();
		const data = JSON.parse(result.content[0].text) as { collections: { category: string }[] };
		expect(data.collections.map((c) => c.category)).toEqual(['燃やせるごみ', '容器プラ']);
	});

	it('find_area resolves a point in Sapporo', async () => {
		const result = await callTool('find_area', { lat: 43.0597, lng: 141.3499 });
		const data = JSON.parse(result.content[0].text) as { areas: { area_id: string }[] };
		expect(data.areas.map((a) => a.area_id)).toEqual(['chuo-6']);
	});

	it('reports domain errors as tool errors', async () => {
		const result = await callTool('get_collections', { area_id: 'nope' });
		expect(result.isError).toBe(true);
		expect(result.content[0].text).toMatch(/unknown area/);
	});

	it('rejects invalid arguments', async () => {
		const res = await rpc('tools/call', { name: 'get_collections', arguments: { from: 'x' } });
		const failed = res.error !== undefined || (res.result as ToolCallResult | undefined)?.isError;
		expect(failed).toBe(true);
	});
});
