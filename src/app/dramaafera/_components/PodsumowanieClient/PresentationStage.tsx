import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { PRESENTATION_HEIGHT, PRESENTATION_WIDTH } from './constants';

export default function PresentationStage({ children }: { children: ReactNode }) {
    const viewportRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const viewport = viewportRef.current;
        const stage = stageRef.current;
        if (!viewport || !stage) return;

        const resize = () => {
            const scale = Math.min(viewport.clientWidth / PRESENTATION_WIDTH, viewport.clientHeight / PRESENTATION_HEIGHT);
            stage.style.setProperty('--presentation-scale', String(scale));
        };
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(viewport);
        return () => observer.disconnect();
    }, []);

    return (
        <div ref={viewportRef} className="absolute inset-0">
            <div
                ref={stageRef}
                className="absolute left-1/2 top-1/2 cursor-pointer select-none overflow-hidden bg-black text-white"
                style={{
                    width: PRESENTATION_WIDTH,
                    height: PRESENTATION_HEIGHT,
                    transform: 'translate(-50%, -50%) scale(var(--presentation-scale, 1))',
                }}
            >
                {children}
            </div>
        </div>
    );
}
