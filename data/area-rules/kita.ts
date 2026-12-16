import type { AreaRuleSet } from '../../src/lib/domain/town';

// Source: https://www.city.sapporo.jp/s068/18480.html
export const kita: AreaRuleSet = {
	ward: '北区',
	areas: {
		'kita-1': [
			{ base: '北', jo: [6, 31], side: '西' },
			{ base: '北', jo: 32, side: '西', chome: [2, 12] },
			{ base: '北', jo: 33, side: '西', chome: [2, 8] }
		],
		'kita-2': [
			{ base: '新川' },
			{ base: '新川西' },
			{ base: '新琴似', jo: [1, 3], chome: [12, 13] },
			{ base: '新琴似', jo: [4, 10], chome: [12, 17] },
			{ base: '新琴似', jo: [11, 12], chome: [14, 17] },
			{ base: '新琴似町' }
		],
		'kita-3': [
			{ base: '新琴似', jo: [1, 10], chome: [1, 11] },
			{ base: '新琴似', jo: [11, 12], chome: [1, 13] }
		],
		'kita-4': [{ base: '屯田' }, { base: '屯田町' }],
		'kita-5': [
			{ base: '麻生町' },
			{ base: '北', jo: 32, side: '西', chome: 13 },
			{ base: '北', jo: 33, side: '西', chome: [9, 12] },
			{ base: '北', jo: [34, 40], side: '西' },
			{ base: '太平' },
			{ base: '篠路町太平' },
			{ base: '百合が原' }
		],
		'kita-6': [
			{ base: '篠路' },
			{ base: '篠路町篠路' },
			{ base: '篠路町福移' },
			{ base: '篠路町上篠路' },
			{ base: '西茨戸' },
			{ base: '東茨戸' },
			{ base: '拓北' },
			{ base: '篠路町拓北' },
			{ base: 'あいの里' },
			{ base: '南あいの里' }
		]
	},
	// Blocks split between areas: polygon goes to the lower-numbered area; the UI shows every candidate.
	overrides: {},
	excluded: {
		百合が原公園: '公園。市の地区定義に記載がなく地区を特定できない'
	}
};
