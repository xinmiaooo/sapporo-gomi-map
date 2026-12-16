<script lang="ts">
	/**
	 * Pull-up sheet at the bottom of the map. Drag the handle up/down (or tap it, or use the
	 * keyboard) to switch between the collapsed summary and the expanded details.
	 */
	import type { Snippet } from 'svelte';
	import { snapAfterDrag, snapAfterTap, type SheetState } from '#lib/client/sheet.js';

	type Props = {
		sheetState: SheetState;
		onStateChange: (state: SheetState) => void;
		onClose: () => void;
		collapsed: Snippet;
		expanded: Snippet;
	};
	let { sheetState, onStateChange, onClose, collapsed, expanded }: Props = $props();

	/** Movement below this is treated as a tap rather than a drag. */
	const TAP_SLOP_PX = 6;

	let startY = $state<number | null>(null);
	let dy = $state(0);
	const dragging = $derived(startY !== null);
	// Allow a little stretch past the end states so the drag feels connected to the finger.
	const offset = $derived(sheetState === 'expanded' ? Math.max(dy, -24) : Math.max(dy, -120));

	function onPointerDown(e: PointerEvent) {
		startY = e.clientY;
		dy = 0;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}

	function onPointerMove(e: PointerEvent) {
		if (startY !== null) dy = e.clientY - startY;
	}

	function onPointerUp() {
		if (startY === null) return;
		const moved = dy;
		startY = null;
		dy = 0;
		onStateChange(
			Math.abs(moved) < TAP_SLOP_PX ? snapAfterTap(sheetState) : snapAfterDrag(sheetState, moved)
		);
	}

	function onPointerCancel() {
		startY = null;
		dy = 0;
	}

	function onClick(e: MouseEvent) {
		// Pointer taps are handled in onPointerUp; this handles keyboard activation only.
		if (e.detail === 0) onStateChange(snapAfterTap(sheetState));
	}
</script>

<section
	class="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-h-[80%] max-w-md flex-col rounded-t-2xl bg-white shadow-[0_-8px_30px_rgba(0,0,0,0.18)] ring-1 ring-black/10 sm:bottom-4 sm:rounded-2xl {dragging
		? ''
		: 'transition-transform duration-200 ease-out motion-reduce:transition-none'}"
	style="transform: translateY({offset}px)"
	aria-label="収集日"
	data-testid="result"
	data-state={sheetState}
>
	<div class="relative shrink-0">
		<button
			type="button"
			class="flex h-9 w-full cursor-grab touch-none items-center justify-center rounded-t-2xl select-none active:cursor-grabbing"
			aria-expanded={sheetState === 'expanded'}
			aria-label={sheetState === 'expanded' ? '詳細をたたむ' : '詳細を引き出す'}
			onpointerdown={onPointerDown}
			onpointermove={onPointerMove}
			onpointerup={onPointerUp}
			onpointercancel={onPointerCancel}
			onclick={onClick}
			data-testid="sheet-handle"
		>
			<span class="h-1.5 w-10 rounded-full bg-gray-300" aria-hidden="true"></span>
		</button>
		<button
			type="button"
			class="absolute top-0.5 right-1 flex size-11 cursor-pointer items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900"
			aria-label="閉じる"
			onclick={onClose}
		>
			<svg
				class="size-5"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				aria-hidden="true"
			>
				<path d="M6 6l12 12M18 6 6 18" />
			</svg>
		</button>
	</div>

	<div
		class="min-h-0 overflow-y-auto overscroll-contain px-4 pb-[calc(env(safe-area-inset-bottom)+1rem)]"
	>
		{#if sheetState === 'expanded'}
			{@render expanded()}
		{:else}
			{@render collapsed()}
		{/if}
	</div>
</section>
