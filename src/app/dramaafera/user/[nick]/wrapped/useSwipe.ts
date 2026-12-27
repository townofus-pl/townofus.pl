import { useRef, type TouchEvent } from "react";

export function useSwipe(onStep: (direction: 1 | -1) => void) {
    const start = useRef<{ x: number; y: number } | null>(null);
    return {
        onTouchStart(event: TouchEvent) {
            const touch = event.touches[0];
            start.current =
                event.touches.length === 1
                    ? { x: touch.clientX, y: touch.clientY }
                    : null;
        },
        onTouchCancel() {
            start.current = null;
        },
        onTouchEnd(event: TouchEvent<HTMLButtonElement>) {
            const origin = start.current;
            start.current = null;
            if (!origin || event.touches.length) return;
            const touch = event.changedTouches[0];
            const dx = touch.clientX - origin.x;
            const dy = touch.clientY - origin.y;
            if (Math.hypot(dx, dy) < 12 && event.cancelable) {
                event.preventDefault();
                event.currentTarget.click();
                return;
            }
            if (Math.abs(dx) < 40 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
            // Do not also trigger the tap handler for this gesture.
            event.preventDefault();
            onStep(dx < 0 ? 1 : -1);
        },
    };
}
