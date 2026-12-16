import type { AreaRuleSet } from '../../src/lib/domain/town';

// Source: https://www.city.sapporo.jp/s068/18486.html
// 澄川 is split between minami-1 and minami-4 at the 番 level inside several 丁目.
export const minami: AreaRuleSet = {
	ward: '南区',
	areas: {
		'minami-1': [
			{ base: '澄川', jo: 2, chome: 4, partial: '澄川2条4丁目12番～14番のみ' },
			{ base: '澄川', jo: 2, chome: 5 },
			{ base: '澄川', jo: 3, chome: 4, partial: '澄川3条4丁目7番のみ' },
			{ base: '澄川', jo: 3, chome: [5, 6] },
			{ base: '澄川', jo: 4, chome: 4, partial: '澄川4条4丁目1番18号～27号、2番～11番のみ' },
			{ base: '澄川', jo: 4, chome: [5, 12] },
			{ base: '澄川', jo: 5, chome: 4, partial: '澄川5条4丁目1番・7番～9番のみ' },
			{ base: '澄川', jo: 5, chome: 5, partial: '澄川5条5丁目1番～9番（9番1～5を除く）のみ' },
			{ base: '澄川', jo: 5, chome: 6, partial: '澄川5条6丁目1番～8番のみ' },
			{ base: '澄川', jo: 5, chome: [7, 13] },
			{ base: '澄川', jo: 6, chome: [7, 13] },
			{ base: '澄川', jo: null, chome: null },
			{ base: '真駒内柏丘' },
			{ base: '真駒内東町' },
			{ base: '真駒内幸町' },
			{ base: '真駒内泉町' },
			{ base: '真駒内南町' }
		],
		'minami-2': [
			{ base: '石山' },
			{ base: '常盤' },
			{ base: '滝野' },
			{ base: '真駒内', jo: null, chome: null },
			{ base: '芸術の森' }
		],
		'minami-3': [
			{ base: '藤野' },
			{ base: '白川' },
			{ base: '簾舞' },
			{ base: '砥山' },
			{ base: '豊滝' },
			{ base: '硬石山' },
			{ base: '小金湯' },
			{ base: '定山渓温泉' },
			{ base: '定山渓' }
		],
		'minami-4': [
			{ base: '澄川', jo: 1, chome: [1, 4] },
			{ base: '澄川', jo: 2, chome: [1, 3] },
			{ base: '澄川', jo: 2, chome: 4, partial: '澄川2条4丁目1番～11番のみ' },
			{ base: '澄川', jo: 3, chome: [1, 3] },
			{ base: '澄川', jo: 3, chome: 4, partial: '澄川3条4丁目1番～6番のみ' },
			{ base: '澄川', jo: 4, chome: [1, 3] },
			{ base: '澄川', jo: 4, chome: 4, partial: '澄川4条4丁目1番1号～17号のみ' },
			{ base: '澄川', jo: 5, chome: 3 },
			{ base: '澄川', jo: 5, chome: 4, partial: '澄川5条4丁目2番～6番のみ' },
			{ base: '澄川', jo: 5, chome: 5, partial: '澄川5条5丁目9番1～5、10番～19番のみ' },
			{ base: '澄川', jo: 5, chome: 6, partial: '澄川5条6丁目9番～14番のみ' },
			{ base: '澄川', jo: 6, chome: [3, 6] },
			{ base: '真駒内本町' },
			{ base: '真駒内曙町' },
			{ base: '真駒内上町' },
			{ base: '真駒内緑町' },
			{ base: '真駒内', jo: null, chome: null, partial: '自衛隊真駒内駐屯地のみ' }
		],
		'minami-5': [
			{ base: '南', jo: [30, 39], side: '西' },
			{ base: '藻岩下' },
			{ base: '川沿', jo: [1, 6] },
			{ base: '北ノ沢' },
			{ base: '中ノ沢' }
		],
		'minami-6': [{ base: '南沢' }],
		'minami-7': [
			{ base: '川沿', jo: [7, 18] },
			{ base: '南沢', jo: 1, chome: 3, partial: '南沢1条3丁目1番5～14、20番、21番のみ' },
			{ base: '石山', jo: 1, chome: 1, partial: '石山1条1丁目12番のみ' }
		]
	},
	// Blocks split between areas: polygon goes to the lower-numbered area; the UI shows every candidate.
	overrides: {
		澄川二条四丁目: 'minami-1',
		澄川三条四丁目: 'minami-1',
		澄川四条四丁目: 'minami-1',
		澄川五条四丁目: 'minami-1',
		澄川五条五丁目: 'minami-1',
		澄川五条六丁目: 'minami-1'
	},
	excluded: {
		藻岩山: '山林。市の地区定義に記載がなく地区を特定できない',
		砥石山: '山林。市の地区定義に記載がなく地区を特定できない',
		真駒内公園: '公園。市の地区定義に記載がなく地区を特定できない',
		川沿町: '市の地区定義に記載がなく地区を特定できない'
	}
};
