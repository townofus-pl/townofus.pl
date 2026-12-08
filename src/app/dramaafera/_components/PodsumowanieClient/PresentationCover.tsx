import Image, { type StaticImageData } from 'next/image';
import { AvatarImageFill } from './AvatarImage';
import styles from './PresentationCover.module.css';

interface PresentationCoverProps {
    dateLabel: string;
    logo: StaticImageData;
    santaLogo: boolean;
    portraits: string[];
    loadingLabel: string | null;
    onStart: () => void;
}

export default function PresentationCover({
    dateLabel,
    logo,
    santaLogo,
    portraits,
    loadingLabel,
    onStart,
}: PresentationCoverProps) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[#140b0b]">
            <section className={styles.cover} aria-labelledby="presentation-title">
                <div className={styles.portraits} aria-hidden="true">
                    {portraits.map((nickname) => (
                        <div key={nickname} className={styles.portrait}>
                            <AvatarImageFill nickname={nickname} />
                        </div>
                    ))}
                </div>
                <div className={styles.shade} aria-hidden="true" />
                <div className={styles.logo}>
                    <Image src={logo} alt="Drama Afera" loading="eager" className={styles.logoImage} data-santa-logo={santaLogo || undefined} />
                </div>
                <div className={styles.copy}>
                    <p className={styles.date}>{dateLabel}</p>
                    <h1 id="presentation-title" className="font-brook">
                        Podsumowanie<br />tygodnia
                    </h1>
                    <button
                        type="button"
                        onClick={onStart}
                        disabled={loadingLabel !== null}
                        className={styles.start}
                    >
                        <span aria-hidden="true">▶</span>
                        <span aria-live="polite">{loadingLabel ?? 'Rozpocznij prezentację'}</span>
                    </button>
                </div>
                <p className={styles.keys}>
                    <kbd>Spacja</kbd> lub klik · dalej <span aria-hidden="true"> / </span> <kbd>Esc</kbd> · wyjście
                </p>
            </section>
        </div>
    );
}
