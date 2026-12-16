<script lang="ts">
	import { shortDate } from '#lib/client/format.js';
	import { loadSchedule } from '#lib/client/schedule-cache.js';
	import { categoryByCode } from '#lib/domain/categories.js';
	import { addDays } from '#lib/domain/date.js';
	import { collectionOn } from '#lib/domain/schedule.js';
	import type { Area, IsoDate } from '#lib/domain/types.js';
	import { categories, meta } from '#lib/dataset.js';
	import CategoryIcon from './CategoryIcon.svelte';

	type Props = {
		area: Area;
		today: IsoDate;
		/** Set when the clicked block is split: which part of it belongs to this area. */
		condition?: string;
	};
	let { area, today, condition }: Props = $props();

	const days = $derived([
		{ label: '今日', date: today },
		{ label: '明日', date: addDays(today, 1) }
	]);
	const schedule = $derived(loadSchedule(area.id));
	const outOfPeriod = $derived(today < meta.periodStart || today > meta.periodEnd);
</script>

<section aria-labelledby="area-{area.id}" data-testid="area-card">
	<h2 id="area-{area.id}" class="text-lg font-bold text-gray-900">{area.label}の収集日</h2>
	{#if condition}
		<p
			class="mt-1 inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-1 text-sm font-semibold text-amber-950"
			data-testid="area-condition"
		>
			<svg
				class="size-4 shrink-0"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				aria-hidden="true"
			>
				<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle
					cx="12"
					cy="9.5"
					r="2.5"
				/>
			</svg>
			{condition}
		</p>
	{/if}

	{#if outOfPeriod}
		<p class="mt-2 text-sm text-amber-900">
			公開データの期間（{meta.periodStart}〜{meta.periodEnd}）外のため表示できません。
		</p>
	{:else}
		{#await schedule}
			<div class="mt-3 grid grid-cols-2 gap-3" aria-hidden="true">
				<div class="h-24 animate-pulse rounded-lg bg-gray-200 motion-reduce:animate-none"></div>
				<div class="h-24 animate-pulse rounded-lg bg-gray-200 motion-reduce:animate-none"></div>
			</div>
			<p class="sr-only">読み込み中</p>
		{:then entries}
			<div class="mt-3 grid grid-cols-2 gap-3" data-testid="day-tiles">
				{#each days as day (day.date)}
					{@const c = collectionOn(entries, day.date)}
					{@const cat = c ? categoryByCode(c.categoryCode, categories) : null}
					<div
						class="flex min-h-24 flex-col justify-between rounded-lg p-3 {cat
							? 'text-white'
							: 'border border-dashed border-gray-300 bg-white text-gray-600'}"
						style={cat ? `background:${cat.color}` : undefined}
					>
						<p class="text-sm font-medium {cat ? 'text-white/90' : ''}">
							{day.label}
							<span class="tabular-nums">{shortDate(day.date)}</span>
						</p>
						{#if cat}
							<div class="mt-2">
								<CategoryIcon code={cat.code} class="size-6" />
								<p class="mt-1 text-lg leading-tight font-bold text-balance">{cat.shortName}</p>
							</div>
						{:else}
							<p class="mt-2 text-lg font-bold">収集なし</p>
						{/if}
					</div>
				{/each}
			</div>
		{:catch e}
			<p class="mt-3 text-sm text-red-800" role="alert">
				{e instanceof Error ? e.message : String(e)}
			</p>
		{/await}
	{/if}
</section>
