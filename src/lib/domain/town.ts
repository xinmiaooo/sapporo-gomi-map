import type { AreaId } from './types';

/**
 * Structured form of an e-Stat small-area name (S_NAME), e.g.
 * `南四条西七丁目` -> { base: '南', jo: 4, side: '西', chome: 7 }.
 */
export type TownName = {
	base: string;
	jo: number | null;
	side: '東' | '西' | null;
	chome: number | null;
	/** Trailing qualifier: a direction after 丁目 (`南郷通十一丁目南`) or a parenthesised note (`（番地）`). */
	suffix: string | null;
};

/** A single number or an inclusive [min, max] range. */
export type NumberMatch = number | readonly [number, number];

/** Matches a TownName. Omitted fields are wildcards. */
export type TownRule = {
	base: string;
	/** `null` requires the name to have no 条. */
	jo?: NumberMatch | null;
	side?: '東' | '西' | null;
	/** `null` requires the name to have no 丁目. */
	chome?: NumberMatch | null;
	suffix?: string | null;
	/**
	 * Set when the city's definition covers only part of this town block (e.g. one side of a street).
	 * The text is shown to users as a boundary caveat.
	 */
	partial?: string;
};

export type AreaRuleSet = {
	/** Ward name as in e-Stat CITY_NAME without 札幌市, e.g. `中央区`. */
	ward: string;
	areas: Record<AreaId, readonly TownRule[]>;
	/** Explicit decisions for blocks split between areas: S_NAME -> area id. */
	overrides: Record<string, AreaId>;
	/** Names deliberately left unassigned (e.g. uninhabited forest), with the reason. */
	excluded: Record<string, string>;
};

/** How the city words one area's share of a block split between areas. */
export type AreaCondition = { areaId: AreaId; text: string };

export type Assignment = {
	areaId: AreaId;
	/** Every candidate area with its condition (chosen area first); empty when not split. */
	conditions: AreaCondition[];
};

type PartialMatch = { areaId: AreaId; text: string };

export type AssignResult = {
	assignments: Map<string, Assignment>;
	errors: string[];
};

const DIGITS: Record<string, number> = {
	一: 1,
	二: 2,
	三: 3,
	四: 4,
	五: 5,
	六: 6,
	七: 7,
	八: 8,
	九: 9
};

/** Converts kanji numerals up to 99 (一, 十一, 二十四). */
export function kanjiToNumber(kanji: string): number {
	const m = /^([一二三四五六七八九])?(十)?([一二三四五六七八九])?$/.exec(kanji);
	if (!m || kanji === '' || (!m[2] && m[1] && m[3])) {
		throw new Error(`not a kanji numeral: "${kanji}"`);
	}
	if (!m[2]) return DIGITS[m[1]];
	return (m[1] ? DIGITS[m[1]] : 1) * 10 + (m[3] ? DIGITS[m[3]] : 0);
}

const N = '[一二三四五六七八九十]+';
const TOWN = new RegExp(
	// A bare side (北十八条西) is only accepted right after 条.
	`^(.+?)(?:(${N})条)?(?:(東|西)?(${N})丁目(東|西|南|北)?|(?<=条)(東|西))?(（.+）)?$`,
	'u'
);

export function parseTownName(name: string): TownName {
	const m = TOWN.exec(name);
	if (!m) throw new Error(`unparseable town name "${name}"`);
	const [, base, jo, side, chome, dirSuffix, bareSide, parenSuffix] = m;
	return {
		base,
		jo: jo ? kanjiToNumber(jo) : null,
		side: ((side ?? bareSide) as '東' | '西' | undefined) ?? null,
		chome: chome ? kanjiToNumber(chome) : null,
		suffix: dirSuffix ?? parenSuffix ?? null
	};
}

function numberMatches(value: number | null, match: NumberMatch | null | undefined): boolean {
	if (match === undefined) return true;
	if (match === null) return value === null;
	if (value === null) return false;
	if (typeof match === 'number') return value === match;
	return value >= match[0] && value <= match[1];
}

export function matchesRule(town: TownName, rule: TownRule): boolean {
	return (
		town.base === rule.base &&
		numberMatches(town.jo, rule.jo) &&
		numberMatches(town.chome, rule.chome) &&
		(rule.side === undefined || town.side === rule.side) &&
		(rule.suffix === undefined || town.suffix === rule.suffix)
	);
}

/**
 * Assigns every name to exactly one area.
 * - Exactly one full (non-partial) match wins; partial matches elsewhere become a note.
 * - Several full matches, or only partial matches without an override, are errors.
 * - Names in `excluded` are skipped; names matching nothing are errors.
 */
export function assignAreas(names: Iterable<string>, rules: AreaRuleSet): AssignResult {
	const assignments = new Map<string, Assignment>();
	const errors: string[] = [];
	const present = new Set<string>();

	for (const name of names) {
		if (present.has(name)) continue;
		present.add(name);
		if (name in rules.excluded) continue;

		let town: TownName;
		try {
			town = parseTownName(name);
		} catch (e) {
			errors.push(`${name}: ${(e as Error).message}`);
			continue;
		}

		const full: AreaId[] = [];
		const partial: PartialMatch[] = [];
		for (const [areaId, areaRules] of Object.entries(rules.areas)) {
			for (const rule of areaRules) {
				if (!matchesRule(town, rule)) continue;
				if (rule.partial === undefined) {
					if (!full.includes(areaId)) full.push(areaId);
				} else {
					partial.push({ areaId, text: rule.partial });
				}
			}
		}

		const override = rules.overrides[name];
		if (override !== undefined) {
			if (!(override in rules.areas)) {
				errors.push(`override ${name}: unknown area ${override}`);
				continue;
			}
			assignments.set(name, assignment(override, partial));
			continue;
		}
		if (full.length > 1) {
			errors.push(`${name}: matches multiple areas (${full.join(', ')})`);
		} else if (full.length === 1) {
			assignments.set(name, assignment(full[0], partial));
		} else if (partial.length > 0) {
			const ids = [...new Set(partial.map((p) => p.areaId))];
			errors.push(`${name}: only partial matches (${ids.join(', ')}); add an override`);
		} else {
			errors.push(`${name}: no area rule matches`);
		}
	}

	for (const name of Object.keys(rules.overrides)) {
		if (!present.has(name)) errors.push(`override ${name}: name not present in boundary data`);
	}
	for (const name of Object.keys(rules.excluded)) {
		if (!present.has(name)) errors.push(`excluded ${name}: name not present in boundary data`);
	}

	return { assignments, errors };
}

function assignment(chosen: AreaId, partial: PartialMatch[]): Assignment {
	const others = partial.filter((p) => p.areaId !== chosen);
	if (others.length === 0) return { areaId: chosen, conditions: [] };
	const own = partial.filter((p) => p.areaId === chosen).map((p) => p.text);
	// A chosen area without its own condition covers the rest of the block.
	const ownText =
		own.length > 0
			? own.join('、')
			: `${others.map((p) => p.text.replace(/のみ$/, '')).join('、')}以外`;
	return {
		areaId: chosen,
		conditions: [
			{ areaId: chosen, text: ownText },
			...others.map((p) => ({ areaId: p.areaId, text: p.text }))
		]
	};
}
