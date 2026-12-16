import type { AreaRuleSet } from '../../src/lib/domain/town';

// Source: https://www.city.sapporo.jp/s068/18484.html
// e-Stat spells 羊ケ丘 (city page: 羊ヶ丘).
export const toyohira: AreaRuleSet = {
	ward: '豊平区',
	areas: {
		'toyohira-1': [{ base: '豊平' }, { base: '旭町' }, { base: '水車町' }],
		'toyohira-2': [
			{ base: '中の島' },
			{ base: '平岸' },
			{ base: '美園' },
			{ base: '月寒西', jo: 1, chome: 2, partial: '月寒西1条2丁目1番45～62のみ' },
			{ base: '月寒西', jo: 1, chome: 3, partial: '月寒西1条3丁目1番35～38のみ' },
			{ base: '月寒西', jo: 2, chome: 4, partial: '月寒西2条4丁目1番のみ' },
			{ base: '月寒中央通', chome: 1, partial: '月寒中央通1丁目1番20のみ' }
		],
		'toyohira-3': [
			{ base: '西岡' },
			{ base: '福住' },
			{ base: '羊ケ丘', partial: '羊ヶ丘7番地のみ' }
		],
		'toyohira-4': [
			{ base: '月寒東' },
			{ base: '月寒西' },
			{ base: '月寒中央通' },
			{ base: '羊ケ丘', partial: '羊ヶ丘1番地のみ' }
		]
	},
	// Blocks split between areas: polygon goes to the lower-numbered area; the UI shows every candidate.
	overrides: {
		羊ケ丘: 'toyohira-3'
	},
	excluded: {}
};
