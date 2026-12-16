import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import process from 'node:process';
import cloudflareAdapter from '@sveltejs/adapter-cloudflare';
import staticAdapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';

/**
 * DEPLOY_TARGET=github-pages builds a fully static site (no /mcp endpoint) under BASE_PATH,
 * e.g. BASE_PATH=/sapporo-gomi-map for https://<user>.github.io/sapporo-gomi-map/.
 * Otherwise the Cloudflare Workers build (with /mcp) is produced.
 */
const githubPages = process.env.DEPLOY_TARGET === 'github-pages';

export default defineConfig({
	ssr: { noExternal: ['maplibre-gl'] },
	plugins: [
		tailwindcss(),
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: githubPages ? staticAdapter({ fallback: '404.html' }) : cloudflareAdapter(),
			paths: { base: process.env.BASE_PATH ?? '' }
		})
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
