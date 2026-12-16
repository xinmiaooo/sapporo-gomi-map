import type { AreaRuleSet } from '../../src/lib/domain/town';

// Source: https://www.city.sapporo.jp/s068/18485.html
// e-Stat spells 里塚緑ケ丘 (city page: 里塚緑ヶ丘); 平岡公園東 parses as base 平岡公園 + side 東.
export const kiyota: AreaRuleSet = {
	ward: '清田区',
	areas: {
		'kiyota-1': [
			{ base: '北野' },
			{ base: '清田' },
			{ base: '真栄' },
			{ base: '有明' },
			{ base: '美しが丘', jo: [1, 3], chome: [1, 2] },
			{ base: '美しが丘', jo: 3, chome: 3, partial: '美しが丘3条3丁目1番・2番・3番55のみ' }
		],
		'kiyota-2': [
			{ base: '平岡' },
			{ base: '平岡公園' },
			{ base: '里塚' },
			{ base: '里塚緑ケ丘' },
			{ base: '美しが丘', jo: [1, 3], chome: [3, 10] },
			{ base: '美しが丘', jo: [4, 5] }
		]
	},
	overrides: {},
	excluded: {}
};
