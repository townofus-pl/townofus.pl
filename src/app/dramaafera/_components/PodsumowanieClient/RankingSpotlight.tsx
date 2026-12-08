import { AvatarImageFill } from './AvatarImage';
import { getRankName, videotext } from './constants';
import { RankingChart } from './RankingChart';
import type { RankingHistoryPoint, SigmaPlayer } from './types';
import styles from './RankingSpotlight.module.css';

interface RankingSpotlightProps {
    player: SigmaPlayer;
    place: number;
    variant: 'sigma' | 'cwel';
    rankingHistory: RankingHistoryPoint[];
    date: string;
    isFullscreen: boolean;
}

export default function RankingSpotlight({
    player,
    place,
    variant,
    rankingHistory,
    date,
    isFullscreen,
}: RankingSpotlightProps) {
    const ratingBefore = Math.round(player.ratingBefore);
    const ratingAfter = Math.round(player.ratingAfter);
    const difference = ratingAfter - ratingBefore;
    const title = variant === 'sigma' ? 'SIGMA' : 'CWEL';

    return (
        <section
            className={styles.frame}
            data-variant={variant}
            aria-labelledby="ranking-spotlight-title"
        >
            <div className={styles.layout}>
                <div className={styles.player}>
                    <div className={styles.avatar}>
                        <AvatarImageFill key={player.nickname} nickname={player.nickname} />
                    </div>
                    <dl className={styles.stats}>
                        <div>
                            <dt className="sr-only">Ranking po sesji</dt>
                            <dd className={`${videotext.className} ${styles.rating}`}>
                                [{ratingAfter}{' '}<span className={styles.ratingMark} aria-hidden="true">&#x0D9E;</span>]
                            </dd>
                        </div>
                        <div>
                            <dt className="sr-only">Ranga</dt>
                            <dd className={`${videotext.className} ${styles.rank}`}>{getRankName(ratingAfter)}</dd>
                        </div>
                        <div>
                            <dt className="sr-only">Pozycja w rankingu</dt>
                            <dd className={`${videotext.className} ${styles.values}`}>
                                {player.rankBefore === player.rankAfter ? (
                                    <span>#{player.rankAfter}</span>
                                ) : (
                                    <>
                                        <span>#{player.rankBefore}</span>
                                        <span className={styles.chevrons} aria-hidden="true" />
                                        <span className={styles.change}>#{player.rankAfter}</span>
                                    </>
                                )}
                            </dd>
                        </div>
                        <div>
                            <dt className="sr-only">Zmiana rankingu</dt>
                            <dd className={`${videotext.className} ${styles.values}`}>
                                <span>{ratingBefore}</span>
                                <span className={styles.chevrons} aria-hidden="true" />
                                <span className={styles.change}>{ratingAfter}</span>
                            </dd>
                            <dd className={`${videotext.className} ${styles.difference}`}>
                                {difference > 0 ? '+' : ''}{difference}
                            </dd>
                        </div>
                    </dl>
                </div>
                <div className={styles.history}>
                    <h2 id="ranking-spotlight-title" className={`${videotext.className} ${styles.heading}`}>
                        <span className={styles.place}>#{place} {title}</span> {player.nickname}
                    </h2>
                    {rankingHistory.length > 0 ? (
                        <div className={styles.plot}>
                            <RankingChart data={rankingHistory} isFullscreen={isFullscreen} weekDate={date} variant={variant} />
                        </div>
                    ) : (
                        <p className={styles.empty}>Brak danych historycznych</p>
                    )}
                </div>
            </div>
        </section>
    );
}
