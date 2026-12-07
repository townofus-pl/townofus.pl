import { useLayoutEffect, useRef } from 'react';
import { videotext } from './constants';
import styles from './IntroSlide.module.css';

const BEND_DURATION_MS = 6400;
const FRAME_INTERVAL_MS = 1000 / 30;
const BAND_COUNT = 80;
const MAX_RASTER_WIDTH = 1600;
const SCAN_COLORS = ['#fff92b', '#fff50a', '#cfc200', '#e3d400'];

function paintNeon(
    target: CanvasRenderingContext2D,
    face: CanvasRenderingContext2D,
    text: string,
    fontSize: number,
    fontFamily: string,
    scale: number,
) {
    const { width, height } = face.canvas;
    face.clearRect(0, 0, width, height);
    target.clearRect(0, 0, width, height);
    face.globalCompositeOperation = 'source-over';
    face.font = `bold ${fontSize}px ${fontFamily}`;
    face.letterSpacing = `${-.11 * fontSize}px`;
    face.textAlign = 'center';
    face.textBaseline = 'middle';
    face.fillStyle = '#fff92b';
    face.fillText(text, width / 2 - .025 * fontSize, height / 2);

    face.globalCompositeOperation = 'source-atop';
    const stripe = .8 * scale;
    for (let row = 0; row * stripe < height; row++) {
        face.fillStyle = SCAN_COLORS[row % SCAN_COLORS.length];
        face.fillRect(0, Math.round(row * stripe), width, Math.round((row + 1) * stripe) - Math.round(row * stripe));
    }

    for (const [radius, color] of [
        [.23, '#d9b50090'],
        [.09, '#eccc009c'],
        [.025, '#fff32ae6'],
    ] as const) {
        target.shadowBlur = radius * fontSize;
        target.shadowColor = color;
        target.drawImage(face.canvas, 0, 0);
    }

    return face.measureText(text).width + 1.6 * fontSize;
}

export default function IntroNeonText({ text }: { text: string }) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const startedAt = useRef<number | null>(null);
    const buffers = useRef<{
        artwork: CanvasRenderingContext2D | null;
        face: CanvasRenderingContext2D | null;
    } | null>(null);

    useLayoutEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const output = canvas.getContext('2d');
        buffers.current ??= {
            artwork: document.createElement('canvas').getContext('2d'),
            face: document.createElement('canvas').getContext('2d'),
        };
        const { artwork, face } = buffers.current;
        if (!output || !artwork || !face) return;

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let frame = 0;
        let lastFrame = 0;
        let amplitude = 0;
        let firstBand = 0;
        let lastBand = BAND_COUNT;
        let disposed = false;
        startedAt.current ??= performance.now();
        const start = startedAt.current;

        function draw(now: number) {
            if (!output || !artwork) return;

            const { width, height } = output.canvas;
            const time = reducedMotion.matches ? 0 : (now - start) / BEND_DURATION_MS;
            output.clearRect(0, 0, width, height);
            for (let band = firstBand; band < lastBand; band++) {
                const left = Math.round(band * width / BAND_COUNT);
                const right = Math.round((band + 1) * width / BAND_COUNT);
                const bandWidth = right - left;
                if (!bandWidth) continue;

                const position = (band + .5) / BAND_COUNT;
                const offset = amplitude * Math.sin(2 * Math.PI * (position - time));
                output.drawImage(artwork.canvas, left, 0, bandWidth, height, left, offset, bandWidth, height);
            }
        }

        function animate(now: number) {
            if (now - lastFrame >= FRAME_INTERVAL_MS) {
                draw(now);
                lastFrame = now - (now - lastFrame) % FRAME_INTERVAL_MS;
            }
            frame = requestAnimationFrame(animate);
        }

        function refresh(force = false) {
            if (disposed || !canvas || !artwork || !face) return;
            const { clientWidth, clientHeight } = canvas;
            if (!clientWidth || !clientHeight) return;

            const scale = Math.min(window.devicePixelRatio || 1, MAX_RASTER_WIDTH / clientWidth);
            const { fontSize, fontFamily } = getComputedStyle(canvas);
            const rasterFontSize = parseFloat(fontSize) * scale;
            const width = Math.round(clientWidth * scale);
            const height = Math.round(clientHeight * scale);
            if (!force && amplitude === .04 * rasterFontSize && canvas.width === width && canvas.height === height) return;
            for (const surface of [canvas, artwork.canvas, face.canvas]) {
                if (surface.width !== width) surface.width = width;
                if (surface.height !== height) surface.height = height;
            }
            const artworkWidth = paintNeon(artwork, face, text, rasterFontSize, fontFamily, scale);
            firstBand = Math.max(0, Math.floor((1 - artworkWidth / width) * BAND_COUNT / 2));
            lastBand = BAND_COUNT - firstBand;
            amplitude = .04 * rasterFontSize;
            draw(performance.now());
            canvas.dataset.ready = 'true';
        }

        function updateMotion() {
            cancelAnimationFrame(frame);
            if (reducedMotion.matches) draw(performance.now());
            else frame = requestAnimationFrame(animate);
        }

        refresh();
        if (document.fonts.status !== 'loaded') void document.fonts.ready.then(() => refresh(true));
        const observer = new ResizeObserver(() => refresh());
        observer.observe(canvas);
        reducedMotion.addEventListener('change', updateMotion);
        updateMotion();

        return () => {
            disposed = true;
            observer.disconnect();
            cancelAnimationFrame(frame);
            reducedMotion.removeEventListener('change', updateMotion);
        };
    }, [text]);

    return (
        <h1 className={`${videotext.className} ${styles.neonWord}`}>
            <canvas ref={canvasRef} className={styles.neonCanvas} aria-hidden="true" />
            <span className={styles.neonFallback}>{text}</span>
        </h1>
    );
}
