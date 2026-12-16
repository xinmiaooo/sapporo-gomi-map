/** Map selection kept in the URL query (`?area=chuo-6` or `?at=lat,lng`) for sharing and reloads. */
export type Selection =
	| { kind: 'none' }
	| { kind: 'area'; areaId: string }
	| { kind: 'point'; lat: number; lng: number }
	| { kind: 'invalid'; reason: string };

const POINT = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/;

export function parseSelection(
	params: URLSearchParams,
	knownAreaIds: ReadonlySet<string>
): Selection {
	const area = params.get('area');
	const at = params.get('at');
	if (area !== null && at !== null) {
		return { kind: 'invalid', reason: 'area と at は同時に指定できません' };
	}
	if (area !== null) {
		return knownAreaIds.has(area)
			? { kind: 'area', areaId: area }
			: { kind: 'invalid', reason: `地区ID「${area}」は存在しません` };
	}
	if (at !== null) {
		const m = POINT.exec(at);
		const lat = m ? Number(m[1]) : NaN;
		const lng = m ? Number(m[2]) : NaN;
		if (!m || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
			return {
				kind: 'invalid',
				reason: `地点「${at}」の形式が正しくありません（例: at=43.06,141.35）`
			};
		}
		return { kind: 'point', lat, lng };
	}
	return { kind: 'none' };
}

export function selectionToSearch(selection: Selection): string {
	const params = new URLSearchParams();
	if (selection.kind === 'area') params.set('area', selection.areaId);
	if (selection.kind === 'point') {
		params.set('at', `${round5(selection.lat)},${round5(selection.lng)}`);
	}
	const s = params.toString();
	return s ? `?${s}` : '';
}

function round5(n: number): number {
	return Math.round(n * 1e5) / 1e5;
}
