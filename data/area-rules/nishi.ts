import type { AreaRuleSet } from '../../src/lib/domain/town';

// Source: https://www.city.sapporo.jp/s068/18487.html
// 八軒一条西一丁目 parses as base 八軒 + jo + side + chome.
export const nishi: AreaRuleSet = {
	ward: '西区',
	areas: {
		'nishi-1': [{ base: '琴似' }, { base: '二十四軒' }, { base: '発寒' }],
		'nishi-2': [
			{ base: '山の手' },
			{ base: '西野', jo: [6, 14] },
			{ base: '西野', jo: null, chome: null },
			{ base: '平和' },
			{ base: '福井' },
			{ base: '小別沢' }
		],
		'nishi-3': [
			{ base: '西野', jo: [1, 5] },
			{ base: '西野', jo: null, chome: null, partial: '西野290番地のみ' },
			{ base: '西町北' },
			{ base: '西町南' },
			{ base: '宮の沢' }
		],
		'nishi-4': [{ base: '八軒' }]
	},
	overrides: {},
	excluded: {}
};
