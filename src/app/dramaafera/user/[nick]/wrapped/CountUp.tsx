import { useEffect, useRef } from "react";

// Keep the exact final value (including units and Polish decimal separators)
// accessible throughout the animation.
export default function CountUp({ value }: { value: string }) {
    const display = useRef<HTMLSpanElement>(null);
    useEffect(() => {
        const node = display.current!;
        const media = window.matchMedia("(prefers-reduced-motion: reduce)");
        const match = /^(\d+)(,\d+)?(%| min| \/ \d+|\/\d+)?$/.exec(value);
        if (!match || media.matches) return;
        const places = (match[2]?.length ?? 1) - 1;
        const target = Number(match[1] + (match[2] ?? "").replace(",", "."));
        if (!target) return;
        const start = performance.now();
        let frame: number;
        function update(now: number) {
            const progress = Math.min(1, Math.max(0, (now - start) / 850));
            if (progress === 1 || media.matches) {
                node.textContent = value;
                return;
            }
            const n = target * (1 - (1 - progress) ** 3);
            node.textContent =
                (places ? n.toFixed(places).replace(".", ",") : Math.floor(n)) +
                (match![3] ?? "");
            frame = requestAnimationFrame(update);
        }
        update(start);
        return () => cancelAnimationFrame(frame);
    }, [value]);
    return (
        <>
            <span aria-hidden ref={display}>
                {value}
            </span>
            <span className="sr-only">{value}</span>
        </>
    );
}
