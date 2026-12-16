/** State of the pull-up result sheet. */
export type SheetState = 'collapsed' | 'expanded';

/** Vertical drag distance (px) needed to switch state; smaller movements snap back. */
export const DRAG_THRESHOLD_PX = 40;

/** State after releasing a drag of `dy` pixels (negative = upwards). */
export function snapAfterDrag(state: SheetState, dy: number): SheetState {
	if (dy <= -DRAG_THRESHOLD_PX) return 'expanded';
	if (dy >= DRAG_THRESHOLD_PX) return 'collapsed';
	return state;
}

/** A tap on the handle toggles the sheet. */
export function snapAfterTap(state: SheetState): SheetState {
	return state === 'collapsed' ? 'expanded' : 'collapsed';
}
