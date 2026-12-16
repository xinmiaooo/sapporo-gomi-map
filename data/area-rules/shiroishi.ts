import type { AreaRuleSet } from '../../src/lib/domain/town';

// Source: https://www.city.sapporo.jp/s068/18482.html
// 本通・平和通・本郷通・南郷通 have 南/北 suffixes in e-Stat (e.g. 南郷通十一丁目南); both sides match.
export const shiroishi: AreaRuleSet = {
	ward: '白石区',
	areas: {
		'shiroishi-1': [
			{ base: '中央' },
			{ base: '本通', chome: [1, 14] },
			{ base: '平和通', chome: [1, 14] },
			{ base: '本郷通', chome: [1, 13] },
			{ base: '南郷通', chome: [1, 14] },
			{ base: '栄通', chome: [1, 14] }
		],
		'shiroishi-2': [
			{ base: '北郷' },
			{ base: '川北' },
			{ base: '川下' },
			{ base: '菊水元町' },
			{ base: '東米里' },
			{ base: '米里' }
		],
		'shiroishi-3': [{ base: '東札幌' }, { base: '菊水' }, { base: '菊水上町' }],
		'shiroishi-4': [
			{ base: '本通', chome: [15, 21] },
			{ base: '平和通', chome: [15, 17] },
			{ base: '南郷通', chome: [15, 21] },
			{ base: '栄通', chome: [15, 21] },
			{ base: '流通センター', chome: [1, 7] }
		]
	},
	overrides: {},
	excluded: {}
};
