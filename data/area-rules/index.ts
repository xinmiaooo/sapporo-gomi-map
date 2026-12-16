import type { AreaRuleSet } from '../../src/lib/domain/town';
import { atsubetsu } from './atsubetsu';
import { chuo } from './chuo';
import { higashi } from './higashi';
import { kita } from './kita';
import { kiyota } from './kiyota';
import { minami } from './minami';
import { nishi } from './nishi';
import { shiroishi } from './shiroishi';
import { teine } from './teine';
import { toyohira } from './toyohira';

export const RULE_SETS: readonly AreaRuleSet[] = [
	chuo,
	kita,
	higashi,
	shiroishi,
	atsubetsu,
	toyohira,
	kiyota,
	minami,
	nishi,
	teine
];
