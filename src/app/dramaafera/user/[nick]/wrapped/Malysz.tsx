"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const frames = [
    0, 2, 1, 2, 0, 1, 2, 0, 0, 3, 3, 3, 3, 2, 1, 0, 2, 1, 2, 0, 0, 0, 0, 0,
];

export default function Malysz() {
    const [frame, setFrame] = useState(0);

    useEffect(() => {
        const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
        let timer: number | undefined;
        function restart() {
            window.clearInterval(timer);
            setFrame(0);
            if (motion.matches || document.hidden) return;
            let tick = 0;
            timer = window.setInterval(() => {
                tick = (tick + 1) % frames.length;
                setFrame(frames[tick]);
            }, 165);
        }
        restart();
        motion.addEventListener("change", restart);
        document.addEventListener("visibilitychange", restart);
        return () => {
            window.clearInterval(timer);
            motion.removeEventListener("change", restart);
            document.removeEventListener("visibilitychange", restart);
        };
    }, []);

    return (
        <>
            {[0, 1, 2, 3].map((i) => (
                <Image
                    key={i}
                    unoptimized
                    loading="eager"
                    width={420}
                    height={420}
                    src={`/wrapped-assets/face${i}.webp`}
                    alt=""
                    style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        opacity: i === frame ? 1 : 0,
                    }}
                />
            ))}
        </>
    );
}
