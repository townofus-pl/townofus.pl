"use client";
import DesktopControls from "./DesktopControls";
import CountUp from "./CountUp";
import { useSwipe } from "./useSwipe";
import Malysz from "./Malysz";
import { useWrappedMedia } from "./useWrappedMedia";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { unlockWrapped } from "./actions";
import { asset, drawStars, seasonCard, prepareCard, shareCard } from "./card";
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
                method="post"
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

function Viewer({ story, profile }: { story: Story; profile: string }) {
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(false);
    const sky = useRef<HTMLCanvasElement>(null);
    const { theme, revealSound, loaded, total, audioReady, failed, retry } =
        useWrappedMedia(story);
    const [started, setStarted] = useState(false);
    const ready = loaded === total && audioReady && !failed;
    const card = useRef<HTMLDivElement>(null);
    const { slides } = story;
    const previousSlide = () => setIndex((i) => Math.max(0, i - 1));
    const nextSlide = () => setIndex((i) => (i + 1) % slides.length);
    const swipe = useSwipe((direction) =>
        setIndex((i) => Math.max(0, i + direction) % slides.length),
    );
    const s = slides[index],
        last = index === slides.length - 1,
        best = s.label === "Najlepsza gra";
    useEffect(() => {
        const sound = revealSound.current;
        return () => {
            if (sound) {
                sound.pause();
                sound.currentTime = 0;
            }
        };
    }, [index, revealSound]);
    const size = Math.min(
        s.symbol ? 15 : s.rows || s.image || s.role ? 20 : 38,
        (s.symbol ? 218 : 133) / s.value.length,
    );
    useEffect(() => {
        if (!started) return;
        drawStars(sky.current);
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        function keys(e: KeyboardEvent) {
            if (e.altKey || e.ctrlKey) return;
            if (e.key === "ArrowRight")
                setIndex((i) => (i + 1) % slides.length);
            if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
            if (e.key === "Escape" && !document.fullscreenElement && !e.repeat)
                location.assign(profile);
        }
        window.addEventListener("keydown", keys);
        return () => {
            document.body.style.overflow = previous;
            window.removeEventListener("keydown", keys);
        };
    }, [slides.length, profile, started]);
    useEffect(() => {
        if (last) card.current?.replaceChildren(seasonCard(story, sky.current));
    }, [last, story]);
    function music() {
        const audio = theme.current!;
        const mute = !audio.paused;
        if (mute) {
            audio.pause();
            revealSound.current?.pause();
        } else void audio.play().catch(() => {});
        try {
            localStorage.setItem("wrapped4:mute", mute ? "yes" : "no");
        } catch {}
    }
    function start() {
        if (!ready) return;
        let muted = false;
        try {
            muted = localStorage.getItem("wrapped4:mute") === "yes";
        } catch {}
        if (!muted) void theme.current!.play().catch(() => {});
        setStarted(true);
    }
    const rows = s.rows?.map(([label, v], i) => (
        <div className="row" key={i}>
            {label}
            <b>{s.description ? v : <CountUp value={v} />}</b>
        </div>
    ));
    return (
        <>
            <audio ref={revealSound} preload="auto" />
            <audio
                ref={theme}
                loop
                preload="auto"
                onPlaying={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
            />
            {!started ? (
                <main className="mx-auto max-w-md px-4 py-16 text-center text-white">
                    <div className="rounded-3xl border border-indigo-400/30 bg-gradient-to-b from-indigo-950 to-zinc-900 p-8 shadow-xl">
                        <p className="text-sm font-bold uppercase tracking-widest text-amber-200">
                            ✦ Sezon 4 ✦
                        </p>
                        <h1 className="my-4 font-brook text-6xl text-amber-50">
                            Wrapped
                        </h1>
                        <p className="desktop-tip text-sm text-indigo-200">
                            Najlepiej ogląda się na telefonie 📱
                        </p>
                        <div role="status" className="my-6 text-indigo-100">
                            {failed
                                ? "Nie udało się wczytać multimediów."
                                : loaded < total
                                  ? `Ładowanie grafik ${loaded}/${total}`
                                  : !audioReady
                                    ? "Ładowanie dźwięku…"
                                    : `Wszystko gotowe, ${story.name}!`}
                        </div>
                        <button
                            disabled={!failed && !ready}
                            onClick={failed ? retry : start}
                            className="mb-5 w-full rounded-full bg-amber-200 py-3 font-bold text-indigo-950 enabled:hover:bg-amber-100 disabled:opacity-50"
                        >
                            {failed ? "Spróbuj ponownie" : "Odtwórz Wrapped ▶"}
                        </button>
                        <Link
                            className="text-sm text-indigo-200 hover:underline"
                            href={profile}
                        >
                            ← Wróć do profilu
                        </Link>
                    </div>
                </main>
            ) : (
                <div className="wrapped-story">
                    <DesktopControls
                        first={index === 0}
                        last={last}
                        previous={previousSlide}
                        next={nextSlide}
                    />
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
                                aria-label={
                                    playing ? "Wycisz muzykę" : "Włącz muzykę"
                                }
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
                                s.legendary && "legendary",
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
                                                s.legendary
                                                    ? "seal legend"
                                                    : "seal"
                                            }
                                        >
                                            {s.legendary && (
                                                <span
                                                    className="burst"
                                                    aria-hidden
                                                    onAnimationStart={(e) => {
                                                        if (
                                                            e.target ===
                                                                e.currentTarget &&
                                                            !theme.current
                                                                ?.paused
                                                        )
                                                            void revealSound.current
                                                                ?.play()
                                                                .catch(
                                                                    () => {},
                                                                );
                                                    }}
                                                >
                                                    {Array.from(
                                                        { length: 12 },
                                                        (_, i) => (
                                                            <i
                                                                key={i}
                                                                style={{
                                                                    transform: `rotate(${i * 30}deg) translateY(-13cqh)`,
                                                                }}
                                                            >
                                                                ✦
                                                            </i>
                                                        ),
                                                    )}
                                                </span>
                                            )}
                                            {s.symbol}
                                        </div>
                                    )}
                                    {(s.image || s.role) && (
                                        <Image
                                            loading="eager"
                                            unoptimized
                                            width={200}
                                            height={200}
                                            style={{ width: "auto" }}
                                            alt=""
                                            className={s.role ? "" : "person"}
                                            src={asset(
                                                s.role
                                                    ? "r" + s.role
                                                    : "p" + s.image,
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
                                        {s.description || s.image || s.role ? (
                                            s.value
                                        ) : (
                                            <CountUp value={s.value} />
                                        )}
                                    </h2>
                                    {s.description ? (
                                        <p>{s.description}</p>
                                    ) : (
                                        <h3>{s.title}</h3>
                                    )}
                                    {best ||
                                    (s.description &&
                                        (s.rows?.length ?? 0) > 2) ? (
                                        <div className="game-stats">{rows}</div>
                                    ) : (
                                        rows
                                    )}
                                </>
                            )}
                        </section>
                        <div id="head">
                            <Malysz key={index} />
                        </div>
                        <p
                            key={`bubble-${index}`}
                            id="bubble"
                            className={s.message.length > 66 ? "long" : ""}
                        >
                            {s.message}
                        </p>
                        <footer>
                            <span
                                style={{
                                    visibility: index ? "visible" : "hidden",
                                }}
                            >
                                ← Wstecz
                            </span>
                            <span>
                                {index + 1} / {slides.length}
                            </span>
                            <span>{last ? "Od nowa ↻" : "Dalej →"}</span>
                        </footer>
                        <button
                            id="prev"
                            {...swipe}
                            aria-label="Poprzedni slajd"
                            onClick={previousSlide}
                        />
                        <button
                            id="next"
                            {...swipe}
                            aria-label={last ? "Od początku" : "Następny slajd"}
                            onClick={nextSlide}
                        />
                        {last && <CardActions story={story} sky={sky} />}
                    </main>
                </div>
            )}
        </>
    );
}

// Safari needs the download or share to start inside the original tap.
function CardActions({
    story,
    sky,
}: {
    story: Story;
    sky: React.RefObject<HTMLCanvasElement | null>;
}) {
    const [file, setFile] = useState<{ png: File; url: string } | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        let cancelled = false;
        let url: string | undefined;
        prepareCard(story, sky.current)
            .then((png) => {
                if (cancelled) return;
                url = URL.createObjectURL(png);
                setFile({ png, url });
            })
            .catch(() => {
                if (!cancelled) setFailed(true);
            });
        return () => {
            cancelled = true;
            if (url) URL.revokeObjectURL(url);
        };
    }, [story, sky, attempt]);
    return (
        <div id="actions">
            {file ? (
                <>
                    <a id="save" download={file.png.name} href={file.url}>
                        <Image
                            src="/images/download-button.svg"
                            alt=""
                            width={16}
                            height={16}
                            unoptimized
                        />
                        Pobierz
                    </a>
                    <button id="share" onClick={() => shareCard(file.png)}>
                        Udostępnij na Discordzie
                    </button>
                </>
            ) : failed ? (
                <button
                    onClick={() => {
                        setFailed(false);
                        setAttempt((i) => i + 1);
                    }}
                >
                    Ponów zapis
                </button>
            ) : (
                <span role="status">Przygotowuję PNG…</span>
            )}
        </div>
    );
}
