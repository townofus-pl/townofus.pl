import { useEffect, useRef, useState } from "react";
import { drawStars } from "./card";

interface Props {
    first: boolean;
    last: boolean;
    previous: () => void;
    next: () => void;
}

export default function DesktopControls({
    first,
    last,
    previous,
    next,
}: Props) {
    const backdrop = useRef<HTMLCanvasElement>(null);
    const [fullscreen, setFullscreen] = useState(false);
    const [error, setError] = useState(false);

    useEffect(() => {
        const desktop = matchMedia(
            "(min-width: 768px) and (hover: hover), (min-width: 1024px) and (pointer: fine)",
        );
        function paint() {
            if (desktop.matches) drawStars(backdrop.current);
        }
        function sync() {
            setFullscreen(!!document.fullscreenElement);
        }
        paint();
        desktop.addEventListener("change", paint);
        document.addEventListener("fullscreenchange", sync);
        return () => {
            desktop.removeEventListener("change", paint);
            document.removeEventListener("fullscreenchange", sync);
        };
    }, []);

    async function toggleFullscreen() {
        setError(false);
        try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else
                await backdrop
                    .current!.closest<HTMLElement>(".wrapped-story")!
                    .requestFullscreen();
        } catch {
            setError(true);
        }
    }

    return (
        <div className="desktop-controls">
            <canvas ref={backdrop} width={900} height={1600} aria-hidden />
            <div className="desktop-planet" aria-hidden />
            <button
                className="side-arrow left"
                disabled={first}
                onClick={previous}
                aria-label="Wstecz"
            >
                <svg viewBox="0 0 24 24">
                    <path d="M15 5l-7 7 7 7" />
                </svg>
            </button>
            <button
                className="side-arrow right"
                onClick={next}
                aria-label={last ? "Od nowa" : "Dalej"}
            >
                <svg viewBox="0 0 24 24">
                    <path
                        d={
                            last
                                ? "M4 4v6h6 M4 10a8 8 0 1 1 1 7"
                                : "M9 5l7 7-7 7"
                        }
                    />
                </svg>
            </button>
            {document.fullscreenEnabled && (
                <button
                    className="expand"
                    onClick={toggleFullscreen}
                    aria-label={
                        fullscreen ? "Wyjdź z pełnego ekranu" : "Pełny ekran"
                    }
                >
                    <svg viewBox="0 0 24 24">
                        <path
                            d={
                                fullscreen
                                    ? "M3 9h6V3 M15 3v6h6 M21 15h-6v6 M9 21v-6H3"
                                    : "M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6"
                            }
                        />
                    </svg>
                    <span>
                        {fullscreen ? "Wyjdź z pełnego ekranu" : "Pełny ekran"}
                    </span>
                </button>
            )}
            {error && (
                <span role="alert">Przeglądarka zablokowała pełny ekran.</span>
            )}
        </div>
    );
}
