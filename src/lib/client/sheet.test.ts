import { describe, expect, it } from 'vitest';
import { DRAG_THRESHOLD_PX, snapAfterDrag, snapAfterTap } from './sheet';

describe('snapAfterDrag', () => {
	it('expands when dragged up past the threshold', () => {
		expect(snapAfterDrag('collapsed', -DRAG_THRESHOLD_PX - 1)).toBe('expanded');
	});

	it('collapses when dragged down past the threshold', () => {
		expect(snapAfterDrag('expanded', DRAG_THRESHOLD_PX + 1)).toBe('collapsed');
	});

	it('stays put for small movements', () => {
		expect(snapAfterDrag('collapsed', -5)).toBe('collapsed');
		expect(snapAfterDrag('expanded', 5)).toBe('expanded');
	});

	it('does not go past the end states', () => {
		expect(snapAfterDrag('expanded', -200)).toBe('expanded');
		expect(snapAfterDrag('collapsed', 200)).toBe('collapsed');
	});
});

describe('toggle via tap', () => {
	it('treats no movement as a tap that toggles', () => {
		expect(snapAfterTap('collapsed')).toBe('expanded');
		expect(snapAfterTap('expanded')).toBe('collapsed');
	});
});
