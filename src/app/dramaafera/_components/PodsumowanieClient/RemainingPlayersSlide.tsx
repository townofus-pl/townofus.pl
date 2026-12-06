import { useState, useEffect } from 'react';
import Image from 'next/image';
import { WeeklyPlayerStats } from './types';
import { AvatarImageFill } from './AvatarImage';

interface RemainingPlayersSlideProps {
    isFullscreen: boolean;
    weeklyStats: WeeklyPlayerStats[];
    step: number;
}

export default function RemainingPlayersSlide({ isFullscreen, weeklyStats, step }: RemainingPlayersSlideProps) {
    const [screenHeight, setScreenHeight] = useState(800);

    useEffect(() => {
        const updateHeight = () => setScreenHeight(window.innerHeight);
        updateHeight();
        window.addEventListener('resize', updateHeight);
        return () => window.removeEventListener('resize', updateHeight);
    }, []);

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

    // Zbiór nicków graczy którzy zostali już odkryci (od kroku 1 w górę)
    const revealedNicknames = new Set<string>();
    if (step > 0) {
        // Dodaj odkrytych graczy (od najsłabszego do obecnie odkrytego)
        playersToReveal.slice(0, step).forEach(player => {
            revealedNicknames.add(player.nickname);
        });
    }

    // Liczba graczy do pokazania (step, bo krok 0 to napis)
    const visibleCount = step;

    // Określ liczbę kolumn - zawsze 2 kolumny gdy więcej niż 1 gracz
    const numberOfColumns = playersToReveal.length > 1 ? 2 : 1;
    const playersPerColumn = Math.ceil(playersToReveal.length / numberOfColumns);
    
    // Automatyczne skalowanie do wysokości ekranu - bazując na liczbie graczy w KOLUMNIE
    const maxPlayers = playersPerColumn; // Używamy liczby graczy w kolumnie, nie całkowitej
    
    // 82% wysokości ekranu dostępne dla listy (zostawiamy 18% na marginesy)
    const availableHeight = screenHeight * 0.82;
    
    // Gap między elementami - stały
    const gapSize = 12;
    
    // Wysokość dostępna dla elementów (po odjęciu odstępów)
    const totalGapHeight = (maxPlayers - 1) * gapSize;
    const heightForItems = availableHeight - totalGapHeight;
    
    // Wysokość pojedynczego elementu - dokładnie obliczona
    const calculatedItemHeight = Math.floor(heightForItems / maxPlayers);
    
    // Dynamiczne rozmiary na podstawie dostępnej przestrzeni
    const avatarSize = Math.max(28, Math.min(100, calculatedItemHeight - 16));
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
                className="flex w-full items-center bg-gradient-to-r from-zinc-800/90 to-zinc-900/90 backdrop-blur-sm rounded-lg shadow-2xl"
                style={{
                    padding: `${padding}px ${padding * 1.5}px ${padding}px ${tileGap}px`,
                    minHeight: calculatedItemHeight,
                    gap: tileGap,
                    border: `${calculatedItemHeight < 60 ? '1px' : '2px'} solid rgba(251, 191, 36, 0.5)`,
                    visibility: isVisible ? 'visible' : 'hidden',
                    opacity: isNew ? 0 : 1,
                    animation: isNew ? 'fadeInSlide 0.7s ease-out forwards' : 'none'
                }}
            >
                <div className={`shrink-0 text-center font-bold tabular-nums text-amber-400 leading-none ${placeFontSize}`} style={{ width: numberWidth }}>
                    {place}
                </div>
                <div
                    className="relative shrink-0 overflow-hidden rounded-lg border-amber-400 shadow-xl"
                    style={{ width: avatarSize, height: avatarSize, borderWidth: calculatedItemHeight < 60 ? 2 : 3 }}
                >
                    {isVisible && <AvatarImageFill nickname={player.nickname} />}
                </div>
                <div className={`min-w-0 flex-1 [overflow-wrap:anywhere] font-bold text-white leading-tight ${fontSize}`}>
                    {player.nickname}
                </div>
                <div className="shrink-0 whitespace-nowrap text-center text-amber-300">
                    <div className={`font-bold tabular-nums leading-none ${fontSize}`}>{player.totalPoints}</div>
                    <div className={`leading-tight ${smallFontSize}`}>DAP</div>
                </div>
            </div>
        );
    }

    const sidebarRows = Math.ceil(allPlayersAlphabetically.length / 2);
    const sidebarAvatarSize = `min(100px, 5vw, calc(90dvh / ${sidebarRows + (sidebarRows - 1) * 0.12}))`;
    const playerAvatars = (
        <div
            className="absolute left-[1.5vw] top-1/2 grid -translate-y-1/2 grid-cols-2"
            style={{ gap: `calc(${sidebarAvatarSize} * 0.12)` }}
        >
            {allPlayersAlphabetically.map(player => {
                const isRevealed = revealedNicknames.has(player.nickname);
                return (
                    <Image
                        key={player.nickname}
                        src={`/images/avatars/${player.nickname}.png`}
                        alt={player.nickname}
                        width={100}
                        height={100}
                        className="rounded-full border-2 border-amber-500 object-cover transition-[filter,opacity] duration-500"
                        style={{
                            width: sidebarAvatarSize,
                            height: sidebarAvatarSize,
                            filter: isRevealed ? 'grayscale(100%)' : 'none',
                            opacity: isRevealed ? 0.3 : 1,
                        }}
                    />
                );
            })}
        </div>
    );

    // Krok 0: Tylko napis
    if (step === 0) {
        return (
            <div className="relative w-full h-full flex items-center justify-center">
                {playerAvatars}

                {/* Centralny napis */}
                <h1 
                    className={`font-bold text-amber-400 text-center ${isFullscreen ? 'text-7xl' : 'text-5xl'}`}
                    style={{
                        textShadow: '0 0 40px rgba(251, 191, 36, 0.7)'
                    }}
                >
                    PODSUMOWANIE DAP<br />Z OSTATNIEJ SESJI
                </h1>
            </div>
        );
    }

    // Krok 1+: Lista graczy (currentStep - 1 bo odejmujemy krok z napisem)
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
        <div className="absolute inset-0 flex flex-col justify-center items-center" style={{ padding: '9vh 0' }}>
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
