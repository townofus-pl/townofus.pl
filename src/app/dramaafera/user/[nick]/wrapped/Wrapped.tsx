"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { unlockWrapped } from "./actions";
import { asset, drawStars, seasonCard, exportCard } from "./card";
import type { Story } from "./types";
import "./wrapped.css";

export default function Wrapped({ slug }: { slug: string }) {
    const [story, setStory] = useState<Story | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const profile = "/dramaafera/user/" + encodeURIComponent(slug);
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const password = String(new FormData(form).get("password")).trim();
        form.reset();
        setBusy(true);
        setError("");
        try {
            const result = await unlockWrapped(slug, password);
            if (!result) {
                setError("Hasło nie pasuje do tego profilu.");
                return;
            }
            for (const slide of result.slides) {
                if (slide.variants?.length)
                    slide.message =
                        slide.variants[
                            Math.floor(Math.random() * slide.variants.length)
                        ];
            }
            setStory(result);
        } catch {
            setError("Nie udało się otworzyć Wrapped. Spróbuj ponownie.");
        } finally {
            setBusy(false);
        }
    }
    if (story) return <Viewer story={story} profile={profile} />;
    return (
        <main className="mx-auto max-w-md px-4 py-16 text-center text-white">
            <form
                onSubmit={submit}
                className="rounded-3xl border border-indigo-400/30 bg-gradient-to-b from-indigo-950 to-zinc-900 p-8 shadow-xl"
            >
                <p className="text-sm font-bold uppercase tracking-widest text-amber-200">
                    ✦ Sezon 4 ✦
                </p>
                <h1 className="my-4 font-brook text-6xl text-amber-50">
                    Wrapped
                </h1>
                <p className="mb-6 text-indigo-100">
                    Wpisz hasło z Discorda dla gracza <strong>{slug}</strong>.
                </p>
                <label className="block text-left font-semibold">
                    Hasło do Wrapped
                    <input
                        required
                        name="password"
                        autoComplete="off"
                        type="password"
                        maxLength={64}
                        className="mt-2 w-full rounded-xl border border-indigo-400/60 bg-black/30 p-3 text-white focus:outline-amber-200"
                    />
                </label>
                {error && (
                    <p role="alert" className="mt-3 text-rose-200">
                        {error}
                    </p>
                )}
                <button
                    disabled={busy}
                    className="my-5 w-full rounded-full bg-amber-200 py-3 font-bold text-indigo-950 hover:bg-amber-100"
                >
                    {busy ? "Sprawdzam…" : "Otwórz Wrapped →"}
                </button>
                <Link
                    className="text-sm text-indigo-200 hover:underline"
                    href={profile}
                >
                    ← Wróć do profilu
                </Link>
            </form>
        </main>
    );
}

const frames = [
    0, 2, 1, 2, 0, 1, 2, 0, 0, 3, 3, 3, 3, 2, 1, 0, 2, 1, 2, 0, 0, 0, 0, 0,
];
function Viewer({ story, profile }: { story: Story; profile: string }) {
    const [index, setIndex] = useState(0);
    const [face, setFace] = useState(0);
    const [playing, setPlaying] = useState(false);
    const sky = useRef<HTMLCanvasElement>(null);
    const theme = useRef<HTMLAudioElement>(null);
    const card = useRef<HTMLDivElement>(null);
    const { slides } = story;
    const s = slides[index],
        last = index === slides.length - 1,
        best = s.label === "Najlepsza gra";
    const size = Math.min(
        s.symbol ? 15 : s.rows || s.image || s.role ? 20 : 38,
        (s.symbol ? 218 : 133) / s.value.length,
    );
    useEffect(() => {
        drawStars(sky.current);
        const audio = theme.current!;
        audio.volume = 0.24;
        try {
            if (localStorage.getItem("wrapped4:mute") !== "yes")
                void audio.play().catch(() => {});
        } catch {}
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        let tick = 0;
        const timer = matchMedia("(prefers-reduced-motion: reduce)").matches
            ? undefined
            : setInterval(() => {
                  if (!document.hidden) setFace(frames[tick++ % frames.length]);
              }, 165);
        function keys(e: KeyboardEvent) {
            if (e.altKey || e.ctrlKey) return;
            if (e.key === "ArrowRight")
                setIndex((i) => (i + 1) % slides.length);
            if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
            if (e.key === "Escape") location.assign(profile);
        }
        window.addEventListener("keydown", keys);
        return () => {
            audio.pause();
            document.body.style.overflow = previous;
            clearInterval(timer);
            window.removeEventListener("keydown", keys);
        };
    }, [slides.length, profile]);
    useEffect(() => {
        if (last) card.current?.replaceChildren(seasonCard(story, sky.current));
    }, [last, story]);
    function music() {
        const audio = theme.current!;
        const mute = !audio.paused;
        if (mute) audio.pause();
        else void audio.play().catch(() => {});
        try {
            localStorage.setItem("wrapped4:mute", mute ? "yes" : "no");
        } catch {}
    }
    const rows = s.rows?.map(([label, v], i) => (
        <div className="row" key={i}>
            {label}
            <b>{v}</b>
        </div>
    ));
    return (
        <div className="wrapped-story">
            <main id="stage">
                <canvas ref={sky} width="900" height="1600" />
                <div className="sky" />
                <div id="bars">
                    {slides.map((_, i) => (
                        <i
                            key={i}
                            className={i <= index ? "lit" : ""}
                        />
                    ))}
                </div>
                <header>
                    <b>Dramaafera</b>
                    <span>Sezon 4</span>
                    <button
                        id="music"
                        onClick={music}
                        aria-label={playing ? "Wycisz muzykę" : "Włącz muzykę"}
                    >
                        {playing ? "🔊" : "🔇"}
                    </button>
                    <Link href={profile} aria-label="Wróć do profilu">
                        ×
                    </Link>
                </header>
                <section
                    key={index}
                    id="panel"
                    aria-live="polite"
                    className={[
                        last && "card-view",
                        best && "best-game",
                        s.description && "profile",
                        s.image && s.rows && "hints",
                    ]
                        .filter(Boolean)
                        .join(" ")}
                >
                    {last ? (
                        <div ref={card} />
                    ) : (
                        <>
                            <small>{s.label}</small>
                            {s.symbol && (
                                <div
                                    className={
                                        s.legendary ? "seal legend" : "seal"
                                    }
                                >
                                    {s.symbol}
                                </div>
                            )}
                            {(s.image || s.role) && (
                                <Image
                                    unoptimized
                                    width={200}
                                    height={200}
                                    style={{ width: "auto" }}
                                    alt=""
                                    className={s.role ? "" : "person"}
                                    src={asset(
                                        s.role ? "r" + s.role : "p" + s.image,
                                    )}
                                />
                            )}
                            <h2
                                style={
                                    {
                                        "--size": `min(${size}cqw,${size * 0.54}cqh)`,
                                    } as React.CSSProperties
                                }
                            >
                                {s.value}
                            </h2>
                            {s.description ? (
                                <p>{s.description}</p>
                            ) : (
                                <h3>{s.title}</h3>
                            )}
                            {best ? (
                                <div className="game-stats">{rows}</div>
                            ) : (
                                rows
                            )}
                        </>
                    )}
                </section>
                <div id="head">
                    <Image
                        unoptimized
                        width={420}
                        height={420}
                        src={asset("face" + face)}
                        alt=""
                    />
                </div>
                <p id="bubble" className={s.message.length > 66 ? "long" : ""}>
                    {s.message}
                </p>
                <footer>
                    <span style={{ visibility: index ? "visible" : "hidden" }}>
                        ← Wstecz
                    </span>
                    <span>
                        {index + 1} / {slides.length}
                    </span>
                    <span>{last ? "Od nowa ↻" : "Dalej →"}</span>
                </footer>
                <button
                    id="prev"
                    aria-label="Poprzedni slajd"
                    onClick={() => setIndex(Math.max(0, index - 1))}
                />
                <button
                    id="next"
                    aria-label={last ? "Od początku" : "Następny slajd"}
                    onClick={() => setIndex((index + 1) % slides.length)}
                />
                {last && (
                    <div id="actions">
                        <button
                            id="save"
                            onClick={() =>
                                exportCard(story, sky.current, false)
                            }
                        >
                            Zapisz ↓
                        </button>
                        <button
                            id="share"
                            onClick={() => exportCard(story, sky.current, true)}
                        >
                            Discord
                        </button>
                    </div>
                )}
                <audio
                    ref={theme}
                    loop
                    preload="none"
                    src="/sounds/among us DRAMA AFERA.mp3"
                    onPlaying={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                />
            </main>
        </div>
    );
}
