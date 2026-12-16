import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import process from 'node:process';
import staticAdapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';

/**
 * The site is built fully static under BASE_PATH,
 * e.g. BASE_PATH=/sapporo-gomi-map for https://<user>.github.io/sapporo-gomi-map/.
 * SvelteKit's `paths.base` must be empty or start with `/` and not end with `/`.
 */
function basePath(value: string | undefined): '' | `/${string}` {
	if (!value) return '';
	if (!value.startsWith('/') || value.endsWith('/')) {
		throw new Error(`BASE_PATH must start with "/" and not end with "/" (got "${value}")`);
	}
	return value as `/${string}`;
}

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
			adapter: staticAdapter({ fallback: '404.html' }),
			paths: { base: basePath(process.env.BASE_PATH) }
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
