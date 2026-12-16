import type { Area, Ward } from './types';

/** The ten wards of Sapporo, keyed by the name used in the city's CSV headers. */
export const WARDS: readonly Ward[] = [
	{ name: '中央区', slug: 'chuo' },
	{ name: '北区', slug: 'kita' },
	{ name: '東区', slug: 'higashi' },
	{ name: '白石区', slug: 'shiroishi' },
	{ name: '厚別区', slug: 'atsubetsu' },
	{ name: '豊平区', slug: 'toyohira' },
	{ name: '清田区', slug: 'kiyota' },
	{ name: '南区', slug: 'minami' },
	{ name: '西区', slug: 'nishi' },
	{ name: '手稲区', slug: 'teine' }
];

const LABEL = /^(\D+)(\d+)$/;

/** Parses a CSV column label such as `中央区1` into an area with an ASCII id. */
export function parseAreaLabel(label: string): Area {
	const m = LABEL.exec(label);
	if (!m) throw new Error(`malformed area label "${label}"`);
	const ward = WARDS.find((w) => w.name === m[1]);
	if (!ward) throw new Error(`unknown ward in area label "${label}"`);
	const number = Number(m[2]);
	return { id: `${ward.slug}-${number}`, label, ward, number };
}
