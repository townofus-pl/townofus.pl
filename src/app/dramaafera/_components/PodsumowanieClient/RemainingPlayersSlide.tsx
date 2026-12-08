import { WeeklyPlayerStats } from './types';
import { AvatarImageFill } from './AvatarImage';
import IntroNeonText from './IntroNeonText';
import { PRESENTATION_HEIGHT, PRESENTATION_WIDTH, videotext } from './constants';
import styles from './RemainingPlayersSlide.module.css';

interface RemainingPlayersSlideProps {
    isFullscreen: boolean;
    weeklyStats: WeeklyPlayerStats[];
    step: number;
}

export default function RemainingPlayersSlide({ isFullscreen, weeklyStats, step }: RemainingPlayersSlideProps) {
    // Sortuj według punktów DAP (malejąco) - tak samo jak w hostinfo
    const sortedStats = [...weeklyStats].sort((a, b) => b.totalPoints - a.totalPoints);
    
    // Sprawdź czy jest remis na 3. miejscu
    const hasThirdPlaceTie = sortedStats.length >= 4 && 
        sortedStats[2].totalPoints === sortedStats[3].totalPoints;
    
    // Gracze do odkrycia:
    // Przy remisie na 3. miejscu: od 5. miejsca (pomijamy top 2 + dwóch na remisie)
    // Normalnie: od 4. miejsca (pomijamy top 3)
    const startIndex = hasThirdPlaceTie ? 4 : 3;
    const playersToReveal = sortedStats.slice(startIndex).reverse(); // Bierzemy od odpowiedniego miejsca w górę i odwracamy
    
    if (playersToReveal.length === 0) {
        return null;
    }

    // Lista WSZYSTKICH graczy (alfabetycznie) do pokazania po lewej stronie
    const allPlayersAlphabetically = [...weeklyStats].sort((a, b) => 
        a.nickname.toLowerCase().localeCompare(b.nickname.toLowerCase())
    );

    // Krok 0 to tytuł, a krok 1 pokazuje listę przed odkryciem graczy.
    const visibleCount = Math.max(0, step - 1);
    const revealedNicknames = new Set(playersToReveal.slice(0, visibleCount).map(player => player.nickname));

    // Określ liczbę kolumn - zawsze 2 kolumny gdy więcej niż 1 gracz
    const numberOfColumns = playersToReveal.length > 1 ? 2 : 1;
    const playersPerColumn = Math.ceil(playersToReveal.length / numberOfColumns);
    
    // Automatyczne skalowanie do wysokości ekranu - bazując na liczbie graczy w KOLUMNIE
    const maxPlayers = playersPerColumn; // Używamy liczby graczy w kolumnie, nie całkowitej
    
    // 82% wysokości ekranu dostępne dla listy (zostawiamy 18% na marginesy)
    const availableHeight = PRESENTATION_HEIGHT * 0.82;
    
    // Gap między elementami - stały
    const gapSize = 12;
    
    // Wysokość dostępna dla elementów (po odjęciu odstępów)
    const totalGapHeight = (maxPlayers - 1) * gapSize;
    const heightForItems = availableHeight - totalGapHeight;
    
    // Wysokość pojedynczego elementu - dokładnie obliczona
    const calculatedItemHeight = Math.floor(heightForItems / maxPlayers);
    
    // Dynamiczne rozmiary na podstawie dostępnej przestrzeni
    const avatarSize = Math.max(28, Math.min(100, calculatedItemHeight - 16));
    const borderWidth = calculatedItemHeight < 60 ? 2 : 3;
    const numberWidth = Math.max(45, Math.min(80, calculatedItemHeight * 0.6));
    const fontSize = calculatedItemHeight >= 100 ? 'text-4xl' : 
                    calculatedItemHeight >= 80 ? 'text-3xl' : 
                    calculatedItemHeight >= 60 ? 'text-2xl' : 
                    calculatedItemHeight >= 45 ? 'text-xl' : 'text-lg';
    const smallFontSize = calculatedItemHeight >= 100 ? 'text-2xl' : 
                         calculatedItemHeight >= 80 ? 'text-xl' : 
                         calculatedItemHeight >= 60 ? 'text-lg' : 
                         calculatedItemHeight >= 45 ? 'text-base' : 'text-sm';
    const padding = Math.max(6, Math.min(16, calculatedItemHeight * 0.12));
    const tileGap = Math.max(6, padding * 0.8);

    const placeFontSize = calculatedItemHeight >= 100 ? 'text-5xl' :
                          calculatedItemHeight >= 80 ? 'text-4xl' :
                          calculatedItemHeight >= 60 ? 'text-3xl' :
                          calculatedItemHeight >= 45 ? 'text-2xl' : 'text-xl';

    function renderPlayerTile(player: WeeklyPlayerStats) {
        const globalIndex = playersToReveal.indexOf(player);
        const isVisible = globalIndex < visibleCount;
        const isNew = globalIndex === visibleCount - 1;
        const place = playersToReveal.length - globalIndex + 3;

        return (
            <div
                key={isVisible ? player.nickname : `placeholder-${player.nickname}`}
                className={`${videotext.className} flex w-full items-center bg-gradient-to-r from-zinc-800/90 to-zinc-900/90 shadow-2xl backdrop-blur-sm`}
                style={{
                    padding: `${padding}px ${padding * 1.5}px ${padding}px ${tileGap}px`,
                    minHeight: calculatedItemHeight,
                    gap: tileGap,
                    border: `${borderWidth}px solid rgba(245, 216, 122, 0.5)`,
                    visibility: isVisible ? 'visible' : 'hidden',
                    opacity: isNew ? 0 : 1,
                    animation: isNew ? 'fadeInSlide 0.7s ease-out forwards' : 'none'
                }}
            >
                <div className={`shrink-0 text-center font-bold tabular-nums text-[#f5d87a] leading-none ${placeFontSize}`} style={{ width: numberWidth }}>
                    {place}
                </div>
                <div
                    className="relative shrink-0 overflow-hidden border-[#f5d87a] shadow-xl"
                    style={{ width: avatarSize, height: avatarSize, borderWidth }}
                >
                    {isVisible && <AvatarImageFill nickname={player.nickname} />}
                </div>
                <div className={`min-w-0 flex-1 font-bold uppercase leading-tight text-white [overflow-wrap:anywhere] ${fontSize}`}>
                    {player.nickname}
                </div>
                <div className="shrink-0 whitespace-nowrap text-center text-[#f5d87a]">
                    <div className={`font-bold tabular-nums leading-none ${fontSize}`}>{player.totalPoints}</div>
                    <div className={`leading-tight ${smallFontSize}`}>DAP</div>
                </div>
            </div>
        );
    }

    const sidebarRows = Math.ceil(allPlayersAlphabetically.length / 2);
    const sidebarAvatarSize = Math.min(100, PRESENTATION_WIDTH * .05, PRESENTATION_HEIGHT * .9 / (sidebarRows + (sidebarRows - 1) * .12));
    const playerAvatars = (
        <div
            className="absolute top-1/2 grid -translate-y-1/2 grid-cols-2"
            style={{ left: PRESENTATION_WIDTH * .015, gap: sidebarAvatarSize * .12 }}
        >
            {allPlayersAlphabetically.map(player => {
                const isRevealed = revealedNicknames.has(player.nickname);
                return (
                    <div
                        key={player.nickname}
                        className={`${styles.sidebarAvatar} ${isRevealed ? styles.revealed : ''}`}
                        style={{ width: sidebarAvatarSize, height: sidebarAvatarSize }}
                    >
                        <div className={styles.signal}>
                            <AvatarImageFill nickname={player.nickname} />
                        </div>
                    </div>
                );
            })}
        </div>
    );

    // Krok 0: Tylko napis
    if (step === 0) {
        return (
            <div className="relative flex h-full w-full items-center justify-center [container-type:inline-size] [--intro-neon-size:12.5cqw]">
                <IntroNeonText text="PODSUMOWANIE" />
            </div>
        );
    }

    // Krok 1+: Lista graczy
    // Podziel graczy na kolumny - zigzag od dołu: prawo, lewo, prawo, lewo...
    // playersToReveal[0] to najsłabszy gracz, playersToReveal[length-1] to najlepszy (4. miejsce)
    const leftColumn: WeeklyPlayerStats[] = [];
    const rightColumn: WeeklyPlayerStats[] = [];
    const centerRow: WeeklyPlayerStats[] = []; // Dla nieparzystej liczby - najlepszy (4. miejsce) samotnie
    
    if (playersToReveal.length % 2 === 1) {
        // Nieparzysta liczba - najlepszy (ostatni w tablicy) sam wyśrodkowany
        centerRow.push(playersToReveal[playersToReveal.length - 1]);
        // Reszta naprzemiennie od najsłabszego: pierwszy w prawo, drugi w lewo...
        for (let i = 0; i < playersToReveal.length - 1; i++) {
            if (i % 2 === 0) {
                rightColumn.push(playersToReveal[i]);
            } else {
                leftColumn.push(playersToReveal[i]);
            }
        }
    } else {
        // Parzysta liczba - normalny zigzag: pierwszy w prawo, drugi w lewo...
        playersToReveal.forEach((player, index) => {
            if (index % 2 === 0) {
                rightColumn.push(player);
            } else {
                leftColumn.push(player);
            }
        });
    }
    
    const hasCenter = centerRow.length > 0;
    const columns = hasCenter ? [leftColumn, centerRow, rightColumn] : [leftColumn, rightColumn];

    return (
        <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ paddingBlock: PRESENTATION_HEIGHT * .09 }}>
            {playerAvatars}

            <div className="relative flex w-3/4 flex-col items-center" style={{ gap: `${gapSize}px` }}>
                {/* Gracz 4. wyśrodkowany na górze (jeśli nieparzysta liczba) */}
                {hasCenter && centerRow.length > 0 && (
                    <div className="flex justify-center" style={{ width: 'calc((100% - 1rem) / 2)', maxWidth: isFullscreen ? 590 : 430 }}>
                        {centerRow.map(renderPlayerTile)}
                    </div>
                )}
                
                {/* Dwie kolumny z resztą graczy */}
                <div className="relative w-full flex justify-center gap-4">
                {columns.filter((_, idx) => !hasCenter || idx !== 1).map((columnPlayers, columnIndex) => {
                    return (
                        <div 
                            key={`column-${columnIndex}`}
                            className="flex flex-col-reverse" 
                            style={{ 
                                width: 'calc((100% - 1rem) / 2)',
                                maxWidth: isFullscreen ? 590 : 430,
                                gap: `${gapSize}px`
                            }}
                        >
                            {columnPlayers.map(renderPlayerTile)}
                        </div>
                    );
                })}
                </div>
            </div>

        </div>
    );
}
