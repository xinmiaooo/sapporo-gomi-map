<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import GomiMap from '#lib/components/GomiMap.svelte';
	import DayTiles from '#lib/components/DayTiles.svelte';
	import DaySummary from '#lib/components/DaySummary.svelte';
	import ResultSheet from '#lib/components/ResultSheet.svelte';
	import type { SheetState } from '#lib/client/sheet.js';
	import DisclaimerSheet from '#lib/components/DisclaimerSheet.svelte';
	import {
		DISCLAIMER_STORAGE_KEY,
		DISCLAIMER_VERSION,
		needsDisclaimer
	} from '#lib/client/disclaimer.js';
	import type { MapHandle } from '#lib/client/map-handle.js';
	import { parseSelection, selectionToSearch, type Selection } from '#lib/client/url-state.js';
	import { isoDateInTokyo } from '#lib/domain/date.js';
	import { locate, type LocateResult } from '#lib/domain/locate.js';
	import { areas, getArea, layers } from '#lib/dataset.js';

	const OFFICIAL_URL = 'https://www.city.sapporo.jp/s066/18477.html';
	const today = isoDateInTokyo(new Date());
	const knownAreaIds = new Set(areas.map((a) => a.id));

	let mapRef: MapHandle | undefined;
	/** Map move requested before the map finished loading (restored from the URL). */
	let pendingMove: ((map: MapHandle) => void) | null = null;

	let marker = $state<{ lng: number; lat: number } | null>(null);
	let result = $state<LocateResult | null>(null);
	let urlError = $state<string | null>(null);
	let disclaimer = $state<'required' | 'info' | null>(null);
	let sheetState = $state<SheetState>('collapsed');

	const candidates = $derived(result?.kind === 'area' ? result.areaIds : []);
	const status = $derived.by(() => {
		if (result === null) return '';
		if (result.kind === 'outside') return '選んだ地点は札幌市の収集地区の外です';
		if (result.kind === 'unresolved') return `${result.name}は地区を特定できません`;
		return `${result.areaIds.map((id) => getArea(id).label).join('、')}の収集日を表示しました`;
	});

	function moveMap(fn: (map: MapHandle) => void) {
		if (mapRef) fn(mapRef);
		else pendingMove = fn;
	}

	function setSheetState(state: SheetState) {
		sheetState = state;
	}

	function setMap(handle: MapHandle) {
		mapRef = handle;
		pendingMove?.(handle);
		pendingMove = null;
	}

	function syncUrl(selection: Selection) {
		// The path comes from resolve('/'); only the query string is appended.
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		void goto(`${resolve('/')}${selectionToSearch(selection)}`, {
			shallow: true,
			replace: true,
			state: {}
		});
	}

	function pick(lng: number, lat: number) {
		urlError = null;
		marker = { lng, lat };
		result = locate(layers, lng, lat);
		// Split blocks need the per-area conditions, which only the expanded sheet shows.
		sheetState = result.kind === 'area' && result.block ? 'expanded' : 'collapsed';
		moveMap((m) => m.flyTo(lng, lat));
		syncUrl({ kind: 'point', lat, lng });
	}

	function close() {
		result = null;
		marker = null;
		urlError = null;
		syncUrl({ kind: 'none' });
	}

	function acceptDisclaimer() {
		try {
			localStorage.setItem(DISCLAIMER_STORAGE_KEY, DISCLAIMER_VERSION);
		} catch {
			// Storage unavailable (e.g. blocked): the sheet will simply be shown again next visit.
		}
		disclaimer = null;
	}

	function onKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && disclaimer === null && (result !== null || urlError !== null))
			close();
	}

	onMount(() => {
		let stored: string | null = null;
		try {
			stored = localStorage.getItem(DISCLAIMER_STORAGE_KEY);
		} catch {
			// Unreadable storage counts as "not accepted yet", so the disclaimer is shown.
		}
		if (needsDisclaimer(stored)) disclaimer = 'required';

		const selection = parseSelection(new URLSearchParams(location.search), knownAreaIds);
		if (selection.kind === 'area') {
			result = { kind: 'area', areaIds: [selection.areaId], block: null };
			sheetState = 'collapsed';
			moveMap((m) => m.fitArea(selection.areaId));
		} else if (selection.kind === 'point') {
			pick(selection.lng, selection.lat);
			moveMap((m) => m.flyTo(selection.lng, selection.lat, 15));
		} else if (selection.kind === 'invalid') {
			urlError = `URLの指定を読み取れませんでした: ${selection.reason}`;
		}
	});
</script>

<svelte:head>
	<title>札幌市ごみ収集日マップ</title>
	<meta
		name="description"
		content="地図をタップすると、札幌市の家庭ごみの今日と明日の収集が分かります。"
	/>
</svelte:head>

<svelte:window onkeydown={onKeydown} />

{#snippet message()}
	{#if urlError}
		<p class="pr-10 text-sm text-amber-900" role="alert">{urlError}</p>
	{:else if result?.kind === 'outside'}
		<p class="pr-10 text-sm text-gray-800">この地点は札幌市の収集地区の外です。</p>
	{:else if result?.kind === 'unresolved'}
		<p class="pr-10 text-sm text-gray-800">
			{result.name}は収集地区を特定できません。<a
				class="font-semibold text-indigo-700 underline"
				href={OFFICIAL_URL}
				target="_blank"
				rel="noopener"
			>
				市の公式ページ
			</a>で確認してください。
		</p>
	{/if}
{/snippet}

<div class="flex h-dvh flex-col">
	<header
		class="z-20 flex shrink-0 items-center gap-2 border-b border-gray-200 bg-white pt-[env(safe-area-inset-top)] pr-[max(env(safe-area-inset-right),0.5rem)] pl-[max(env(safe-area-inset-left),1rem)] shadow-sm"
	>
		<svg
			class="size-6 shrink-0 text-emerald-700"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v6M14 11v6" />
		</svg>
		<h1 class="min-w-0 flex-1 truncate py-3 text-lg font-bold text-gray-900">
			札幌市ごみ収集日マップ
		</h1>
		<button
			type="button"
			class="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900"
			aria-label="このサイトについて（免責事項）"
			onclick={() => (disclaimer = 'info')}
		>
			<svg
				class="size-6"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
				aria-hidden="true"
			>
				<circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" stroke-linecap="round" />
			</svg>
		</button>
	</header>

	<main class="relative min-h-0 w-full flex-1" aria-label="地図">
		<GomiMap selectedAreaIds={candidates} {marker} onPick={pick} onReady={setMap} />

		<p class="sr-only" aria-live="polite">{status}</p>

		{#if result === null && !urlError}
			<p
				class="pointer-events-none absolute top-3 left-1/2 w-max max-w-[calc(100%-6rem)] -translate-x-1/2 rounded-full bg-white/95 px-4 py-2 text-center text-sm font-medium text-gray-800 shadow-md ring-1 ring-black/10"
			>
				地図をタップしてごみの日を確認
			</p>
		{/if}

		{#if result !== null || urlError}
			<ResultSheet {sheetState} onStateChange={setSheetState} onClose={close}>
				{#snippet collapsed()}
					{#if result?.kind === 'area'}
						<div class="space-y-2">
							{#if result.block}
								<p class="text-sm font-semibold text-amber-900" data-testid="split-hint">
									地区が分かれる丁目です。引き出して条件を確認してください
								</p>
							{/if}
							{#each candidates as id (id)}
								<DaySummary area={getArea(id)} {today} />
							{/each}
						</div>
					{:else}
						{@render message()}
					{/if}
				{/snippet}
				{#snippet expanded()}
					{#if result?.kind === 'area'}
						<div class="space-y-4">
							{#if result.block}
								<p class="text-sm text-gray-800" data-testid="split-warning">
									<span class="font-semibold">
										{result.block.name}
									</span>は地区が分かれています。下の条件で、お住まいの地区を確かめてください（詳しくは<a
										class="font-semibold text-indigo-700 underline"
										href={OFFICIAL_URL}
										target="_blank"
										rel="noopener"
									>
										市の公式ページ
									</a>）。
								</p>
								{#each result.block.conditions as c (c.areaId)}
									<DayTiles area={getArea(c.areaId)} {today} condition={c.text} />
								{/each}
							{:else}
								{#each result.areaIds as id (id)}
									<DayTiles area={getArea(id)} {today} />
								{/each}
							{/if}
						</div>
					{:else}
						{@render message()}
					{/if}
				{/snippet}
			</ResultSheet>
		{/if}
	</main>
</div>

<DisclaimerSheet
	mode={disclaimer}
	onAccept={acceptDisclaimer}
	onClose={() => (disclaimer = null)}
/>
