import type { AreaRuleSet } from '../../src/lib/domain/town';

// Source: https://www.city.sapporo.jp/s068/18479.html (令和8年9月～令和9年9月)
// Names follow e-Stat spelling (旭ケ丘, 宮ケ丘).
export const chuo: AreaRuleSet = {
	ward: '中央区',
	areas: {
		'chuo-1': [
			{ base: '南', jo: 4, side: '西', chome: [7, 8], partial: '南4条通の南側のみ' },
			{ base: '南', jo: [5, 8], side: '西', chome: [7, 8] },
			{ base: '南', jo: 9, side: '西', chome: [4, 6], partial: '南9条通の南側のみ' },
			{ base: '南', jo: 9, side: '西', chome: [7, 12] },
			{ base: '南', jo: [10, 13], side: '西', chome: [5, 12] },
			{ base: '南', jo: 14, side: '西', chome: 5 },
			{ base: '南', jo: 14, side: '西', chome: [6, 12], partial: '行啓通の北側のみ' }
		],
		'chuo-2': [
			{ base: '南', jo: 14, side: '西', chome: [6, 12], partial: '行啓通の南側のみ' },
			{ base: '南', jo: 15, side: '西', chome: [4, 12] },
			{ base: '南', jo: 16, side: '西', chome: [1, 12] },
			{ base: '南', jo: 17, side: '西', chome: [4, 15] },
			{ base: '南', jo: 17, side: '西', chome: [16, 17], partial: '南17条通の南側のみ' },
			{ base: '南', jo: [18, 30], side: '西' }
		],
		'chuo-3': [
			{ base: '南', jo: 3, side: '西', chome: [11, 12], partial: '南3条通の南側のみ' },
			{ base: '南', jo: 4, side: '西', chome: [9, 10], partial: '南4条通の南側のみ' },
			{ base: '南', jo: 4, side: '西', chome: [11, 27] },
			{ base: '南', jo: [5, 8], side: '西', chome: [9, 27] },
			{ base: '南', jo: 7, side: '西', chome: 8, partial: '南7条西8丁目1024番地のみ' },
			{ base: '南', jo: [9, 16], side: '西', chome: [13, 23] },
			{ base: '南', jo: 17, side: '西', chome: [16, 17], partial: '南17条通の北側のみ' },
			{ base: '南', jo: 17, side: '西', chome: 18 },
			{ base: '円山' },
			{ base: '双子山' },
			{ base: '界川' },
			{ base: '旭ケ丘' },
			{ base: '伏見' },
			{ base: '円山西町', chome: 9, partial: '円山西町9丁目5番・6番のみ' }
		],
		'chuo-4': [
			{ base: '北', jo: 1, side: '西', chome: [10, 19], partial: '北1条通の北側のみ' },
			{ base: '北', jo: 2, side: '西', chome: [8, 19] },
			{ base: '北', jo: [3, 4], side: '西', chome: [8, 20] },
			{ base: '北', jo: [5, 11], side: '西', chome: [9, 20] },
			{ base: '北', jo: [12, 14], side: '西', chome: [15, 19] },
			{ base: '北', jo: [15, 22], side: '西' }
		],
		'chuo-5': [
			{ base: '大通', side: '西', chome: [20, 28] },
			{ base: '南', jo: [1, 3], side: '西', chome: [20, 28] },
			{ base: '北', jo: [1, 2], side: '西', chome: [20, 28] },
			{ base: '北', jo: [3, 11], side: '西', chome: [21, 30] },
			{ base: '北', jo: 12, side: '西', chome: [20, 23] },
			{ base: '北', jo: 14, side: '西', chome: 20 },
			{ base: '宮の森' },
			{ base: '宮ケ丘' },
			{ base: '盤渓' },
			{ base: '円山西町' }
		],
		'chuo-6': [
			{ base: '大通', side: '西', chome: [1, 19] },
			{ base: '大通', side: '東' },
			{ base: '南', side: '東' },
			{ base: '北', side: '東' },
			{ base: '南', jo: [1, 2], side: '西', chome: [1, 19] },
			{ base: '南', jo: 3, side: '西', chome: [1, 10] },
			{ base: '南', jo: 3, side: '西', chome: [13, 18] },
			{ base: '南', jo: 3, side: '西', chome: [11, 12], partial: '南3条通の北側のみ' },
			{ base: '南', jo: 4, side: '西', chome: [1, 6] },
			{ base: '南', jo: 4, side: '西', chome: [7, 10], partial: '南4条通の北側のみ' },
			{ base: '南', jo: [5, 8], side: '西', chome: [1, 6] },
			{ base: '南', jo: 9, side: '西', chome: [1, 3] },
			{ base: '南', jo: 9, side: '西', chome: [4, 6], partial: '南9条通の北側のみ' },
			{ base: '南', jo: [10, 15], side: '西', chome: [1, 3] },
			{ base: '北', jo: 1, side: '西', chome: [1, 9] },
			{ base: '北', jo: 1, side: '西', chome: [10, 19], partial: '北1条通の南側のみ' },
			{ base: '北', jo: [2, 4], side: '西', chome: [1, 7] },
			{ base: '北', jo: 5, side: '西', chome: [1, 8] },
			{ base: '中島公園' }
		]
	},
	// Blocks split between areas: polygon goes to the lower-numbered area; the UI shows every candidate.
	overrides: {
		南三条西十一丁目: 'chuo-3',
		南三条西十二丁目: 'chuo-3',
		南四条西七丁目: 'chuo-1',
		南四条西八丁目: 'chuo-1',
		南四条西九丁目: 'chuo-3',
		南四条西十丁目: 'chuo-3',
		南九条西四丁目: 'chuo-1',
		南九条西五丁目: 'chuo-1',
		南九条西六丁目: 'chuo-1',
		南十四条西六丁目: 'chuo-1',
		南十四条西七丁目: 'chuo-1',
		南十四条西八丁目: 'chuo-1',
		南十四条西九丁目: 'chuo-1',
		南十四条西十丁目: 'chuo-1',
		南十四条西十一丁目: 'chuo-1',
		南十四条西十二丁目: 'chuo-1',
		南十七条西十六丁目: 'chuo-2',
		南十七条西十七丁目: 'chuo-2',
		北一条西十丁目: 'chuo-4',
		北一条西十一丁目: 'chuo-4',
		北一条西十二丁目: 'chuo-4',
		北一条西十三丁目: 'chuo-4',
		北一条西十四丁目: 'chuo-4',
		北一条西十五丁目: 'chuo-4',
		北一条西十六丁目: 'chuo-4',
		北一条西十七丁目: 'chuo-4',
		北一条西十八丁目: 'chuo-4',
		北一条西十九丁目: 'chuo-4'
	},
	excluded: {
		南四条西二十八丁目: '市の地区定義に記載がなく地区を特定できない',
		南五条西二十八丁目: '市の地区定義に記載がなく地区を特定できない'
	}
};
