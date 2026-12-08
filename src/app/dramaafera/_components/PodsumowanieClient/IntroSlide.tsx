import Image, { type StaticImageData } from 'next/image';
import { useId, type CSSProperties } from 'react';
import { videotext } from './constants';
import { AvatarImageFill } from './AvatarImage';
import IntroNeonText from './IntroNeonText';
import styles from './IntroSlide.module.css';

const INTRO_TEXTS = ['A', 'AMONG', 'US', 'DRA', 'DRAMA', 'A', 'AFE'];
const LOGO_IMPACT_MS = 340;
const RGB_CHANNELS = [
    { name: 'red', matrix: '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0' },
    { name: 'green', matrix: '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0' },
    { name: 'blue', matrix: '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0' },
];

// Impulsy z referencji po przeliczeniu nagrania z prędkości ×0,14.
// Każda próbka określa przesunięcie R/G/B, w pikselach obrazu logo.
const LOGO_GLITCH = [
    { ms: 0, x: [-18, 8, -29], y: [3, -6, -12], blur: 3 },
    { ms: 22, x: [-5, 1, 5], y: [0, -1, 1], blur: 1.4 },
    { ms: 46, x: [0, 0, 0], y: [0, 0, 0], blur: .7 },
    { ms: 51, x: [-13, 6, 14], y: [3, -5, 2], blur: 2.7 },
    { ms: 72, x: [0, 0, 0], y: [0, 0, 0], blur: .3 },
    { ms: 85, x: [5, -7, 7], y: [-3, 5, -2], blur: .7 },
    { ms: 103, x: [0, 0, 0], y: [0, 0, 0], blur: 0 },
    { ms: 126, x: [8, -8, 7], y: [0, 3, -3], blur: .6 },
    { ms: 145, x: [-19, 3, 9], y: [-2, 1, 1], blur: .8 },
    { ms: 164, x: [-3, -2, 12], y: [2, 0, -3], blur: .6 },
    { ms: 176, x: [-12, 3, 8], y: [-1, 0, 2], blur: .5 },
    { ms: 202, x: [0, 0, 0], y: [0, 0, 0], blur: 0 },
    { ms: 224, x: [-6, 4, -2], y: [0, -1, 2], blur: .2 },
    { ms: 235, x: [-1, 0, 1], y: [0, 0, 0], blur: .08 },
    { ms: 251, x: [0, 0, 0], y: [0, 0, 0], blur: 0 },
    { ms: 266, x: [-2, -1, 4], y: [0, 0, -1], blur: .08 },
    { ms: 286, x: [1, -2, 2], y: [0, 0, -.5], blur: .04 },
    { ms: 308, x: [-1, 1, 0], y: [0, 0, 0], blur: 0 },
    { ms: 324, x: [0, 0, 0], y: [0, 0, 0], blur: 0 },
    { ms: LOGO_IMPACT_MS, x: [0, 0, 0], y: [0, 0, 0], blur: 0 },
];
const GLITCH_TIMING = {
    dur: `${LOGO_IMPACT_MS}ms`,
    keyTimes: LOGO_GLITCH.map(({ ms }) => ms / LOGO_IMPACT_MS).join(';'),
    calcMode: 'discrete',
    fill: 'freeze',
} as const;

function LogoGlitchFilter({ id }: { id: string }) {
    return (
        <svg className="absolute" width="0" height="0" aria-hidden="true">
            <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
                <feGaussianBlur in="SourceGraphic" result="softened">
                    <animate attributeName="stdDeviation" values={LOGO_GLITCH.map(({ blur }) => blur).join(';')} {...GLITCH_TIMING} />
                </feGaussianBlur>
                {RGB_CHANNELS.flatMap(({ name, matrix }, index) => [
                    <feColorMatrix key={`${name}-matrix`} in="softened" values={matrix} />,
                    <feOffset key={name} result={name}>
                        <animate attributeName="dx" values={LOGO_GLITCH.map(({ x }) => x[index]).join(';')} {...GLITCH_TIMING} />
                        <animate attributeName="dy" values={LOGO_GLITCH.map(({ y }) => y[index]).join(';')} {...GLITCH_TIMING} />
                    </feOffset>,
                ])}
                <feBlend in="red" in2="green" mode="screen" result="rg" />
                <feBlend in="rg" in2="blue" mode="screen" />
            </filter>
        </svg>
    );
}

interface IntroSlideProps {
    logoSrc: StaticImageData;
    santaLogo: boolean;
    isFullscreen: boolean;
    currentStep: number;
    introInitialDelayPassed: boolean;
    randomAvatars: string[];
}

export default function IntroSlide({
    isFullscreen,
    currentStep,
    introInitialDelayPassed,
    randomAvatars,
    logoSrc,
    santaLogo,
}: IntroSlideProps) {
    const introText = INTRO_TEXTS[currentStep];
    const filterId = useId();
    const isLogoVisible = currentStep === INTRO_TEXTS.length;
    const avatarStrip = randomAvatars.length > 0
        ? [randomAvatars[randomAvatars.length - 1], ...randomAvatars, ...randomAvatars]
        : [];

    return (
        <div
            className="relative h-full overflow-hidden bg-[#361512]"
            style={{ '--logo-impact-duration': `${LOGO_IMPACT_MS}ms` } as CSSProperties}
        >
            {isLogoVisible && <LogoGlitchFilter id={filterId} />}
            <div className={`absolute inset-0 ${isLogoVisible ? styles.logoImpact : ''}`}>
                {/* Taśma pozostaje zamontowana pod napisami, żeby animacja trwała podczas odsłonięcia. */}
                <div className={`overflow-hidden ${styles.impactBackdrop}`} aria-hidden="true">
                    <div
                        className="flex h-full w-max animate-scroll-left will-change-transform motion-reduce:animate-none"
                        style={{ animationDuration: `${randomAvatars.length * 4}s` }}
                    >
                        {avatarStrip.map((player, index) => (
                            <div
                                key={`${player}-${index}`}
                                className={`relative h-full w-[48rem] shrink-0 -mr-[168px] bg-[#361512] sepia-[.75] saturate-[.9] ${index === 0 ? '-ml-[600px]' : ''}`}
                                style={{ clipPath: 'polygon(25% 0%, 100% 0%, 75% 100%, 0% 100%)' }}
                            >
                                <AvatarImageFill nickname={player} />
                            </div>
                        ))}
                    </div>
                    <div className={styles.backdropShade} />
                </div>

                <div className="absolute inset-0 flex items-center justify-center" aria-hidden={Boolean(introText)}>
                    <div className={styles.logoGlow} aria-hidden="true" />
                    <Image
                        src={logoSrc}
                        data-santa-logo={santaLogo || undefined}
                        alt="Drama Afera Intro"
                        className={`${styles.logoImage} ${isLogoVisible ? styles.logoFringe : ''}`}
                        style={{ '--logo-fringe': `url("#${filterId}")` } as CSSProperties}
                    />
                    <p
                        className={`${videotext.className} absolute left-1/2 top-1/2 -translate-x-1/2 whitespace-nowrap text-center font-medium text-amber-200 [text-shadow:0_6px_32px_#1a0706] ${isFullscreen ? 'text-4xl' : 'text-lg'}`}
                        style={{ marginTop: randomAvatars.length > 0 ? '420px' : '-110px', letterSpacing: '-0.02em' }}
                    >
                        POWERED BY ZIOMSON, MALKIZ &amp; QUARTIES
                    </p>
                </div>
            </div>

            {introText && (
                <div className={`absolute inset-0 flex items-center justify-center bg-black ${styles.textFrame}`}>
                    {introInitialDelayPassed && <IntroNeonText text={introText} />}
                </div>
            )}
        </div>
    );
}
