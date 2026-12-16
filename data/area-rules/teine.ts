import type { AreaRuleSet } from '../../src/lib/domain/town';

// Source: https://www.city.sapporo.jp/s068/18488.html
export const teine: AreaRuleSet = {
	ward: '手稲区',
	areas: {
		'teine-1': [{ base: '西宮の沢' }, { base: '富丘' }, { base: '手稲本町' }],
		'teine-2': [{ base: '前田' }, { base: '曙' }, { base: '新発寒' }, { base: '手稲前田' }],
		'teine-3': [
			{ base: '稲穂' },
			{ base: '金山' },
			{ base: '手稲金山' },
			{ base: '星置' },
			{ base: '星置南' },
			{ base: '手稲山口' },
			{ base: '明日風' },
			{ base: '曙', jo: 12, chome: 2, partial: '曙12条2丁目' },
			{ base: '曙', jo: 7, chome: 3, partial: '曙7条3丁目の明日風側' }
		]
	},
	// Blocks split between areas: polygon goes to the lower-numbered area; the UI shows every candidate.
	overrides: {},
	excluded: {
		手稲富丘: '市の地区定義に記載がなく地区を特定できない',
		手稲星置: '市の地区定義に記載がなく地区を特定できない'
	}
};
