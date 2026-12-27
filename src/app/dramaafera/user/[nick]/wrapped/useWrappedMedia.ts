import { useEffect, useMemo, useRef, useState } from "react";
import { asset } from "./card";
import type { Story } from "./types";

function graphics(story: Story) {
    const urls = new Set<string>([
        "/wrapped-assets/sky.svg",
        "/images/download-button.svg",
        asset("p" + story.name),
        ...[0, 1, 2, 3].map((i) => asset("face" + i)),
    ]);
    for (const slide of story.slides) {
        if (slide.image) urls.add(asset("p" + slide.image));
        if (slide.role) urls.add(asset("r" + slide.role));
    }
    return Array.from(urls);
}

export function useWrappedMedia(story: Story) {
    const urls = useMemo(() => graphics(story), [story]);
    const revealSound = useRef<HTMLAudioElement>(null);
    const theme = useRef<HTMLAudioElement>(null);
    const [loaded, setLoaded] = useState(0);
    const [audioReady, setAudioReady] = useState(false);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const tracks: [HTMLAudioElement, string, number][] = [
            [theme.current!, "/sounds/wrapped.mp3", 0.24],
        ];
        if (story.slides.some((slide) => slide.legendary)) {
            tracks.push([revealSound.current!, "/sounds/sfx/whoosh.mp3", 0.48]);
        }
        const controller = new AbortController();
        const { signal } = controller;
        const images: HTMLImageElement[] = [];
        const objectUrls: string[] = [];
        function fail() {
            if (!signal.aborted) {
                controller.abort();
                setFailed(true);
            }
        }
        async function loadAudio([
            audio,
            path,
            volume,
        ]: (typeof tracks)[number]) {
            const response = await fetch(path, { signal });
            if (!response.ok) throw Error("Audio unavailable");
            const track = await response.blob();
            if (signal.aborted) return;
            const url = URL.createObjectURL(track);
            objectUrls.push(url);
            audio.volume = volume;
            await new Promise<void>((resolve, reject) => {
                // The full file is already in memory. iOS may defer decoding
                // until the user taps Play, even with preload="auto".
                const fallback = window.setTimeout(resolve, 1500);
                signal.addEventListener("abort", () => clearTimeout(fallback), {
                    once: true,
                });
                audio.addEventListener(
                    "canplay",
                    () => {
                        clearTimeout(fallback);
                        resolve();
                    },
                    {
                        once: true,
                        signal,
                    },
                );
                audio.addEventListener(
                    "error",
                    () => reject(Error("Audio unavailable")),
                    { once: true, signal },
                );
                audio.src = url;
                audio.load();
            });
        }
        const timeout = window.setTimeout(fail, 120_000);
        const pictures = urls.map(async (url) => {
            const image = new Image();
            images.push(image);
            image.src = url;
            await image.decode();
            if (!signal.aborted) setLoaded((n) => n + 1);
        });
        Promise.all([...pictures, ...tracks.map(loadAudio)])
            .then(() => {
                clearTimeout(timeout);
                if (!signal.aborted) setAudioReady(true);
            })
            .catch(fail);

        return () => {
            clearTimeout(timeout);
            controller.abort();
            images.length = 0;
            for (const [audio] of tracks) {
                audio.pause();
                audio.removeAttribute("src");
                audio.load();
            }
            objectUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [urls, attempt, story]);

    function retry() {
        setLoaded(0);
        setAudioReady(false);
        setFailed(false);
        setAttempt((n) => n + 1);
    }
    return {
        theme,
        revealSound,
        loaded,
        total: urls.length,
        audioReady,
        failed,
        retry,
    };
}
