import type { AreaRuleSet } from '../../src/lib/domain/town';

// Source: https://www.city.sapporo.jp/s068/18481.html
export const higashi: AreaRuleSet = {
	ward: '東区',
	areas: {
		'higashi-1': [{ base: '北', jo: [34, 51], side: '東', chome: [1, 15] }],
		'higashi-2': [
			{ base: '北', jo: [34, 49], side: '東', chome: [16, 30] },
			{ base: '伏古', jo: [11, 14], chome: [1, 5] },
			{ base: '丘珠町' },
			{ base: '栄町' },
			{ base: '北丘珠' },
			{ base: '東苗穂町' }
		],
		'higashi-3': [
			{ base: '伏古', jo: [1, 10], chome: [1, 5] },
			{ base: '東苗穂' },
			{ base: '東雁来' },
			{ base: '東雁来町' },
			{ base: '中沼' },
			{ base: '中沼町' },
			{ base: '中沼西' }
		],
		'higashi-4': [{ base: '北', jo: [5, 33], side: '東', chome: [1, 7] }],
		'higashi-5': [{ base: '北', jo: [15, 33], side: '東', chome: [8, 15] }],
		'higashi-6': [
			{ base: '北', jo: [4, 14], side: '東', chome: [8, 20] },
			{ base: '北', jo: [15, 33], side: '東', chome: [16, 23] },
			{ base: '苗穂町' },
			{ base: '本町' }
		]
	},
	// Blocks split between areas: polygon goes to the lower-numbered area; the UI shows every candidate.
	overrides: {},
	excluded: {
		モエレ沼公園: '公園。市の地区定義に記載がなく地区を特定できない'
	}
};
