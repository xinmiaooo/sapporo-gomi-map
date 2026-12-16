<script lang="ts">
	/** Decorative pictogram per garbage category; always shown next to the category name. */
	type Props = { code: string; class?: string };
	let { code, class: className = 'size-4' }: Props = $props();

	const PATHS: Record<string, string> = {
		// flame
		'1': 'M12 3c.8 3 4.5 4.6 4.5 9a4.5 4.5 0 0 1-9 0c0-2.2 1.2-3.6 2.4-4.5.1 1.6.9 2.6 2.1 2.9-.4-3 .1-5.3 0-7.4z',
		// cracked jar
		'2': 'M8 3h8M7 6h10l-1 14a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1L7 6zM11 9l2 2.5-1.5 2 1.5 2',
		// bottle
		'8': 'M10 2h4v3.5l1.5 2.5V20a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1V8L10 5.5zM8.5 12h7',
		// food tray
		'9': 'M3 9h18l-2.2 8.2a1 1 0 0 1-1 .8H6.2a1 1 0 0 1-1-.8zM7 9V6.5h10V9',
		// paper
		'10': 'M6 3h8.5L18 6.5V21H6zM14 3v4h4M9 11h6M9 14.5h6M9 18h4',
		// leaf
		'11': 'M5 19C5 10 11 5 19 5c0 8.5-5.5 14-14 14zM5 19l8.5-8.5'
	};

	const d = $derived(PATHS[code]);
</script>

{#if d}
	<svg
		class={className}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.8"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path {d} />
	</svg>
{/if}
