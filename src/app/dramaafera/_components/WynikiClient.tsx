"use client";

import { useState, useEffect, useCallback, useRef, useMemo } from "react";

import PlayerTable from "@/app/_components/PlayerTable";
import RoleTable from "@/app/_components/RoleTable";
import SessionHighlightsDialog from './SessionHighlightsDialog';
import type { GameDateEntry, SessionSummary } from "@/app/dramaafera/_services";
import { CURRENT_SEASON } from "@/app/dramaafera/_constants/seasons";
import { getSessionResults } from "@/app/dramaafera/_actions/seasonActions";
import { getGameSessionListForDisplay } from "@/app/dramaafera/_actions/listaCweliActions";
import type { ListaCweliDisplayEntry } from "@/app/dramaafera/_services/gameSessionList/types";
import { AvatarImageFill } from "@/app/dramaafera/_components/PodsumowanieClient/AvatarImage";

import { useColorblindMode } from '@/app/dramaafera/_hooks/useColorblindMode';

interface WynikiClientProps {
    initialDates: GameDateEntry[];
    initialResults: SessionSummary | null;
    seasonId: number;
    listaCweli?: ListaCweliDisplayEntry[];
}

export default function WynikiClient({ initialDates, initialResults, seasonId, listaCweli = [] }: WynikiClientProps) {
    const [colorblindMode, setColorblindMode] = useColorblindMode();
    const [showHighlights, setShowHighlights] = useState(false);

    // Merge dates and Lista Cweli into combined list
    const combinedDates = useMemo(() => {
        const getSortableDateNumber = (date: string): number => {
            const normalized = date.replace(/[^\d]/g, '');
            const parsed = Number.parseInt(normalized, 10);
            return Number.isNaN(parsed) ? 0 : parsed;
        };

        const combined: Array<{
            date: string;
            displayDate: string;
            type: 'games' | 'lista';
            gamesData?: GameDateEntry;
            listaData?: ListaCweliDisplayEntry;
        }> = [];

        // Add game dates
        initialDates.forEach((dateEntry) => {
            combined.push({
                date: dateEntry.date,
                displayDate: dateEntry.displayDate,
                type: 'games',
                gamesData: dateEntry,
            });
        });

        // Add Lista Cweli entries
        listaCweli.forEach((lista) => {
            combined.push({
                date: lista.date,
                displayDate: lista.displayDate,
                type: 'lista',
                listaData: lista,
            });
        });

        // Sort by date descending
        return combined.sort((a, b) => getSortableDateNumber(b.date) - getSortableDateNumber(a.date));
    }, [initialDates, listaCweli]);

    const [selectedDate, setSelectedDate] = useState<string>(
        combinedDates[0] ? `${combinedDates[0].date}__${combinedDates[0].type}` : ""
    );
    const selectedPlainDate = selectedDate ? selectedDate.split('__')[0] : '';
    const [resultsData, setResultsData] = useState<SessionSummary | null>(
        combinedDates[0]?.type === 'games' ? initialResults : null
    );
    const [listaCweliData, setListaCweliData] = useState<ListaCweliDisplayEntry | null>(
        combinedDates[0]?.type === 'lista' ? combinedDates[0]?.listaData ?? null : null
    );
    const [selectedDateType, setSelectedDateType] = useState<'games' | 'lista'>(combinedDates[0]?.type ?? 'games');
    const [dataLoading, setDataLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdateHash, setLastUpdateHash] = useState<string>(() =>
        initialResults
            ? JSON.stringify({
                  players: initialResults.players.map(p => ({ name: p.name, wins: p.wins, loses: p.loses })),
                  games: initialResults.games.length,
              })
            : ""
    );
    const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Ref to access lastUpdateHash inside useCallback without making it a dependency
    const lastUpdateHashRef = useRef(lastUpdateHash);
    useEffect(() => { lastUpdateHashRef.current = lastUpdateHash; }, [lastUpdateHash]);

    const listaCweliLastUpdateHashRef = useRef(JSON.stringify(listaCweliData));

    // Pobieranie wyników przez server action
    const fetchResultsData = useCallback(async (date: string, isAutoRefresh = false) => {
        try {
            if (isAutoRefresh) {
                setIsRefreshing(true);
            } else {
                setDataLoading(true);
            }
            setError(null);

            const data = await getSessionResults(date, seasonId);

            // Oblicz hash danych aby sprawdzić czy się zmieniły
            const dataHash = JSON.stringify({
                players: data.players.map(p => ({ name: p.name, wins: p.wins, loses: p.loses })),
                games: data.games.length
            });

            // Aktualizuj tylko jeśli dane się zmieniły lub to nie jest auto-refresh
            if (dataHash !== lastUpdateHashRef.current || !isAutoRefresh) {
                setResultsData(data);
                setLastUpdateHash(dataHash);
                setLastUpdateTime(new Date());
            }
        } catch (err) {
            console.error('Błąd pobierania wyników:', err);
            setError("Nie udało się pobrać wyników. Spróbuj ponownie później.");
            setResultsData(null);
        } finally {
            setDataLoading(false);
            setIsRefreshing(false);
        }
    }, [seasonId]);

    const fetchListaCweliData = useCallback(async (listId: number, isAutoRefresh = false) => {
        try {
            if (isAutoRefresh) {
                setIsRefreshing(true);
            } else {
                setDataLoading(true);
            }
            setError(null);

            const list = await getGameSessionListForDisplay(seasonId, listId);
            const dataHash = JSON.stringify(list);

            // Aktualizuj tylko jeśli dane się zmieniły lub to nie jest auto-refresh
            if (dataHash !== listaCweliLastUpdateHashRef.current || !isAutoRefresh) {
                setListaCweliData(list);
                listaCweliLastUpdateHashRef.current = dataHash;
                setLastUpdateTime(new Date());
            }
        } catch (err) {
            console.error('Błąd pobierania Lista Cweli:', err);
            setError("Nie udało się pobrać listy. Spróbuj ponownie później.");
            setListaCweliData(null);
            listaCweliLastUpdateHashRef.current = JSON.stringify(null);
        } finally {
            setDataLoading(false);
            setIsRefreshing(false);
        }
    }, [seasonId]);

    // Auto-odświeżanie co 5 minut tylko dla najnowszej pozycji w bieżącym sezonie (#299).
    useEffect(() => {
        if (seasonId !== CURRENT_SEASON) return;
        if (!selectedDate || !combinedDates.length) return;

        const newestItem = combinedDates[0];
        if (selectedDate !== `${newestItem.date}__${newestItem.type}`) return;

        const interval = setInterval(() => {
            if (selectedDateType === 'games') {
                fetchResultsData(selectedPlainDate, true);
            } else if (newestItem.listaData) {
                fetchListaCweliData(newestItem.listaData.id, true);
            }
        }, 300000);

        return () => clearInterval(interval);
    }, [seasonId, selectedDate, selectedDateType, selectedPlainDate, combinedDates, fetchResultsData, fetchListaCweliData]);

    const handleDateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setShowHighlights(false);
        const compoundValue = e.target.value;
        setSelectedDate(compoundValue);

        const [dateValue, typeValueRaw] = compoundValue.split('__');
        if (!dateValue || (typeValueRaw !== 'games' && typeValueRaw !== 'lista')) {
            return;
        }

        const typeValue: 'games' | 'lista' = typeValueRaw;
        const selectedItem = combinedDates.find(
            item => item.date === dateValue && item.type === typeValue
        );
        if (selectedItem) {
            setSelectedDateType(selectedItem.type);
            if (selectedItem.type === 'games') {
                fetchResultsData(dateValue);
            } else if (selectedItem.listaData) {
                fetchListaCweliData(selectedItem.listaData.id);
            }
        }
    };

    if (combinedDates.length === 0) {
        return (
            <div className="min-h-screen rounded-xl bg-zinc-900/50 text-white container mx-auto px-4 py-8">
                <div className="flex items-center justify-center py-12">
                    <p className="text-gray-400 text-lg">Brak dostępnych wyników</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen rounded-xl bg-zinc-900/50 text-white container mx-auto px-4 py-8">
            {/* Nagłówek z wyborem daty — zawsze widoczny gdy są dostępne daty */}
            {combinedDates.length > 0 && (
                <div className="max-w-7xl mx-auto mb-8">
                    <div className="grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-3 mb-2 lg:grid-cols-[1fr_auto_1fr]">
                        <div className="contents lg:col-start-2 lg:row-start-1 lg:flex lg:items-center lg:justify-center lg:gap-3">
                            <h1 className="col-start-1 row-start-1 text-xl min-[380px]:text-2xl sm:text-4xl font-bold text-white whitespace-nowrap">
                                Wyniki dnia
                            </h1>
                            <select
                                value={selectedDate}
                                onChange={handleDateChange}
                                aria-label="Wybierz datę wyników"
                                className="col-span-2 row-start-2 justify-self-center bg-zinc-800 border border-gray-600 rounded-lg px-4 py-2 text-white text-xl sm:text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 font-barlow hover:bg-zinc-700 transition-colors cursor-pointer"
                                style={{ minWidth: '200px' }}
                            >
                                {combinedDates.map((item) => (
                                    <option key={`${item.date}-${item.type}`} value={`${item.date}__${item.type}`} className="font-barlow text-base">
                                        {item.displayDate} {item.type === 'lista' ? '(lista)' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <label className="col-start-2 row-start-1 justify-self-end lg:col-start-3 inline-flex min-h-11 items-center gap-1.5 sm:gap-2 rounded-lg border border-zinc-700 bg-zinc-800/80 px-2 sm:px-3 py-2 text-[10px] sm:text-sm text-zinc-200 whitespace-nowrap cursor-pointer hover:bg-zinc-700/80 focus-within:ring-2 focus-within:ring-blue-400">
                            <input
                                type="checkbox"
                                checked={colorblindMode}
                                onChange={(event) => setColorblindMode(event.target.checked)}
                                aria-describedby="colorblind-mode-description"
                                className="h-4 w-4 accent-blue-500 cursor-pointer"
                            />
                            Tryb dla daltonistów
                        </label>
                    </div>
                    <p id="colorblind-mode-description" className="sr-only">
                        Dodaje oznaczenia W — wygrana i L — przegrana przy ikonach ról i awatarach graczy.
                    </p>

                    {/* Wskaźnik auto-refresh dla najnowszej daty (tylko bieżący sezon) */}
                    {seasonId === CURRENT_SEASON && selectedDate === (combinedDates[0] ? `${combinedDates[0].date}__${combinedDates[0].type}` : '') && (
                        <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                            <div className={`w-2 h-2 rounded-full ${isRefreshing ? 'bg-yellow-400 animate-pulse' : 'bg-green-400'}`}></div>
                            <span>
                                {isRefreshing ? 'Odświeżanie...' : lastUpdateTime ? `Ostatnia aktualizacja: ${lastUpdateTime.toLocaleTimeString('pl-PL')}` : 'Auto-odświeżanie włączone'}
                            </span>
                        </div>
                    )}
                </div>
            )}

            {/* Błąd */}
            {error && (
                <div className="max-w-2xl mx-auto mb-8">
                    <div className="bg-red-900/30 border border-red-700/50 rounded-xl p-4 text-center">
                        <p className="text-red-300">{error}</p>
                    </div>
                </div>
            )}

            {/* Ładowanie danych */}
            {dataLoading && (
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-400 mx-auto mb-4"></div>
                    <p className="text-gray-300">Ładowanie wyników...</p>
                </div>
            )}

            {/* Wyświetlanie wyników gier */}
            {selectedDateType === 'games' && resultsData && !dataLoading && resultsData.players.length > 0 && (
                <div className="max-w-7xl mx-auto bg-zinc-900/80 rounded-xl p-3 sm:p-8">
                    <PlayerTable
                        players={resultsData.players}
                        reversedGames={resultsData.games}
                        detailedGames={resultsData.detailedGames}
                        date={selectedPlainDate}
                        colorblindMode={colorblindMode}
                        hideZeroStats={true}
                        seasonId={seasonId}
                    />

                    {/* Statystyki zwycięstw */}
                    <div className="mt-8 flex flex-wrap justify-center gap-6 text-lg">
                        <button type="button" onClick={() => setShowHighlights(true)} aria-haspopup="dialog"
                            className="order-last rounded-lg border border-yellow-500/50 bg-yellow-500/10 px-6 py-3 font-semibold text-yellow-300 transition-colors hover:bg-yellow-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400">
                            Ciekawe statystyki
                        </button>
                        <div className="bg-blue-900/60 rounded-lg px-6 py-3 border border-blue-700/50 text-blue-200 font-semibold flex items-center gap-2">
                            <span className="text-blue-400 text-2xl"></span>Wygrane Crewmatów: <span className="text-blue-300 font-bold">{resultsData.crewmateWins}</span>
                        </div>
                        <div className="bg-red-900/60 rounded-lg px-6 py-3 border border-red-700/50 text-red-200 font-semibold flex items-center gap-2">
                            <span className="text-red-400 text-2xl"></span>Wygrane Impostorów: <span className="text-red-300 font-bold">{resultsData.impostorWins}</span>
                        </div>
                        <div className="bg-yellow-900/60 rounded-lg px-6 py-3 border border-yellow-700/50 text-yellow-200 font-semibold flex items-center gap-2">
                            <span className="text-yellow-400 text-2xl"></span>Wygrane Neutrali: <span className="text-yellow-300 font-bold">{resultsData.neutralWins}</span>
                        </div>
                    </div>

                    {/* Tabela ról */}
                    <h3 className="text-3xl font-bold mb-6 mt-12 text-center">Statystyki ról</h3>
                    <RoleTable
                        roles={resultsData.roles}
                        reversedGames={resultsData.games}
                        detailedGames={resultsData.detailedGames}
                        date={selectedPlainDate}
                        colorblindMode={colorblindMode}
                        hideZeroStats={true}
                        seasonId={seasonId}
                    />

                    {showHighlights && <SessionHighlightsDialog session={resultsData} seasonId={seasonId} onClose={() => setShowHighlights(false)} />}
                </div>
            )}

            {/* Wyświetlanie Lista Cweli */}
            {selectedDateType === 'lista' && listaCweliData && (
                <div className="max-w-7xl mx-auto bg-zinc-900/80 rounded-xl p-3 sm:p-8">
                    <div className="space-y-6">
                        <div className="text-center">
                            <h2 className="text-3xl font-bold text-yellow-400 mb-2">Lista Cweli</h2>
                            <p className="text-gray-400">{listaCweliData.players.length} graczy</p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {listaCweliData.players.map((player) => (
                                <div
                                    key={player.name}
                                    className="flex flex-col items-center gap-2 p-3 bg-zinc-800/50 rounded-lg border border-zinc-700 hover:border-yellow-500 transition-colors"
                                >
                                    <div className="relative w-16 h-16">
                                        <AvatarImageFill
                                            nickname={player.name}
                                            className="object-cover rounded-lg"
                                        />
                                    </div>
                                    <p className="text-sm font-semibold text-center text-white truncate w-full">
                                        {player.name} ({player.eloRanking ?? 2000})
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Brak wyników gier */}
            {selectedDateType === 'games' && resultsData && !dataLoading && resultsData.players.length === 0 && (
                <div className="max-w-2xl mx-auto">
                    <div className="bg-gray-800/50 rounded-xl p-6 text-center">
                        <p className="text-gray-300 text-lg">Brak gier dla wybranej daty</p>
                    </div>
                </div>
            )}

            {/* Brak Lista Cweli */}
            {selectedDateType === 'lista' && !listaCweliData && !dataLoading && (
                <div className="max-w-2xl mx-auto">
                    <div className="bg-gray-800/50 rounded-xl p-6 text-center">
                        <p className="text-gray-300 text-lg">Brak listy graczy dla wybranej daty</p>
                    </div>
                </div>
            )}
        </div>
    );
}
