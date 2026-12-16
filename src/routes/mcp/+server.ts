import type { RequestHandler } from './$types';
import { handleMcpRequest } from '#lib/server/mcp.js';

export const prerender = false;

const handler: RequestHandler = ({ request }) => handleMcpRequest(request);

export const GET = handler;
export const POST = handler;
export const DELETE = handler;
