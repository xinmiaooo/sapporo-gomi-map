<script lang="ts">
	/** One-line "today / tomorrow" summary of an area, for the collapsed result sheet. */
	import { loadSchedule } from '#lib/client/schedule-cache.js';
	import { categoryByCode } from '#lib/domain/categories.js';
	import { addDays } from '#lib/domain/date.js';
	import { collectionOn } from '#lib/domain/schedule.js';
	import type { Area, IsoDate } from '#lib/domain/types.js';
	import { categories, meta } from '#lib/dataset.js';
	import CategoryIcon from './CategoryIcon.svelte';

	type Props = { area: Area; today: IsoDate };
	let { area, today }: Props = $props();

	const days = $derived([
		{ label: '今日', date: today },
		{ label: '明日', date: addDays(today, 1) }
	]);
	const schedule = $derived(loadSchedule(area.id));
	const outOfPeriod = $derived(today < meta.periodStart || today > meta.periodEnd);
</script>

<div class="flex items-center gap-3" data-testid="area-summary">
	<p class="w-16 shrink-0 text-sm font-bold text-gray-900">{area.label}</p>
	{#if outOfPeriod}
		<p class="text-sm text-amber-900">データの期間外です</p>
	{:else}
		{#await schedule}
			<p class="text-sm text-gray-500">読み込み中…</p>
		{:then entries}
			<ul class="flex min-w-0 flex-1 gap-2">
				{#each days as day (day.date)}
					{@const c = collectionOn(entries, day.date)}
					{@const cat = c ? categoryByCode(c.categoryCode, categories) : null}
					<li
						class="min-w-0 flex-1 rounded-lg px-2.5 py-1.5 {cat
							? 'text-white'
							: 'border border-dashed border-gray-300 text-gray-600'}"
						style={cat ? `background:${cat.color}` : undefined}
					>
						<span class="block text-xs font-medium {cat ? 'text-white/90' : ''}">{day.label}</span>
						{#if cat}
							<span class="flex items-center gap-1 text-sm leading-tight font-bold text-balance">
								<CategoryIcon code={cat.code} class="size-4 shrink-0" />
								{cat.shortName}
							</span>
						{:else}
							<span class="block text-sm font-bold">収集なし</span>
						{/if}
					</li>
				{/each}
			</ul>
		{:catch}
			<p class="text-sm text-red-800">読み込めませんでした</p>
		{/await}
	{/if}
</div>
