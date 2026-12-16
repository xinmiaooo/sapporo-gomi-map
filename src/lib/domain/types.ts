/** ISO date in `YYYY-MM-DD` (Asia/Tokyo calendar day). */
export type IsoDate = string;

/** Stable ASCII area identifier, e.g. `chuo-1`. */
export type AreaId = string;

export type Ward = {
	/** Ward name as used in the city's CSV headers, e.g. `中央区`. */
	name: string;
	/** ASCII slug, e.g. `chuo`. */
	slug: string;
};

export type Area = {
	id: AreaId;
	/** CSV column name, e.g. `中央区1`. */
	label: string;
	ward: Ward;
	number: number;
};

/** A garbage category that is actually collected. */
export type Category = {
	code: string;
	/** Full name from the city's code table. */
	name: string;
	/** Short name for the UI and calendar titles. */
	shortName: string;
	/** Hex colour for the UI. */
	color: string;
};

/**
 * How a raw code from the calendar CSV is interpreted.
 * `none` means "no collection" (blank cells and explicitly configured codes such as `0`).
 */
export type CodeResolution = { kind: 'collect'; category: Category } | { kind: 'none' };

export type Collection = {
	date: IsoDate;
	categoryCode: string;
};

/** One parsed CSV row: date plus the raw cell value for each area column (`null` = blank). */
export type CalendarRow = {
	date: IsoDate;
	cells: ReadonlyMap<string, string | null>;
};

export type ParsedCalendar = {
	/** Area column labels in CSV order, e.g. `中央区1`. */
	areaLabels: readonly string[];
	rows: readonly CalendarRow[];
};

export type DatasetMeta = {
	source: string;
	license: string;
	attribution: string;
	periodStart: IsoDate;
	periodEnd: IsoDate;
	fetchedAt: string;
	notes: readonly string[];
};
