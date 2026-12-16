<script lang="ts">
	import { meta } from '#lib/dataset.js';

	type Props = {
		/** `required`: first visit, must accept. `info`: reopened from the title bar, can be closed. */
		mode: 'required' | 'info' | null;
		onAccept: () => void;
		onClose: () => void;
	};
	let { mode, onAccept, onClose }: Props = $props();

	const OFFICIAL_URL = 'https://www.city.sapporo.jp/s066/18477.html';
	let dialog: HTMLDialogElement;

	$effect(() => {
		if (mode && !dialog.open) dialog.showModal();
		if (!mode && dialog.open) dialog.close();
	});

	function onCancel(e: Event) {
		// Escape must not skip the first-visit confirmation.
		e.preventDefault();
		if (mode === 'info') onClose();
	}
</script>

<dialog
	bind:this={dialog}
	oncancel={onCancel}
	aria-labelledby="disclaimer-title"
	class="fixed inset-x-0 bottom-0 m-0 mt-auto max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-2xl bg-white p-0 text-gray-900 shadow-2xl backdrop:bg-black/50 sm:inset-auto sm:m-auto sm:max-w-lg sm:rounded-2xl"
	data-testid="disclaimer"
>
	<div class="px-5 pt-5 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
		<div class="mx-auto mb-4 h-1 w-10 rounded-full bg-gray-300 sm:hidden" aria-hidden="true"></div>
		<h2 id="disclaimer-title" class="text-xl font-bold">ご利用の前に</h2>

		<ul class="mt-4 space-y-3 text-base leading-relaxed text-gray-800">
			<li>
				このサイトは<strong>
					札幌市の公式サービスではありません
				</strong>。札幌市のオープンデータをもとに個人が作成したものです。
			</li>
			<li>
				収集日は「{meta.attribution}」（{meta.periodStart}〜{meta.periodEnd}）をもとに表示しています。臨時の変更（大雪・災害など）は反映されません。
			</li>
			<li>
				地区の境界は<strong>
					町丁目単位で推定
				</strong>したものです。通りや番地で地区が分かれる場所や境界付近では、実際と異なることがあります。
			</li>
			<li>
				ごみを出す前に、必ず市の公式情報で確認してください。このサイトの利用によって生じた損害について、作成者は責任を負いません。
			</li>
		</ul>

		<a
			class="mt-4 inline-flex min-h-11 items-center font-semibold text-indigo-700 underline"
			href={OFFICIAL_URL}
			target="_blank"
			rel="noopener"
		>
			札幌市の公式ページ（家庭ごみの収集日）
		</a>

		<div class="mt-5">
			{#if mode === 'info'}
				<button
					type="button"
					class="h-12 w-full cursor-pointer rounded-xl bg-gray-900 text-base font-semibold text-white hover:bg-gray-700"
					onclick={onClose}
				>
					閉じる
				</button>
			{:else}
				<button
					type="button"
					class="h-12 w-full cursor-pointer rounded-xl bg-gray-900 text-base font-semibold text-white hover:bg-gray-700"
					onclick={onAccept}
				>
					内容を理解して使う
				</button>
			{/if}
		</div>
	</div>
</dialog>
