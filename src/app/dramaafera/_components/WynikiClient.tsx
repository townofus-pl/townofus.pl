"use client";

import { useState, useEffect, useEffectEvent, useCallback, useRef } from "react";

import PlayerTable from "@/app/_components/PlayerTable";
import RoleTable from "@/app/_components/RoleTable";
import SessionHighlightsDialog from './SessionHighlightsDialog';
import type { GameDateEntry, SessionSummary } from "@/app/dramaafera/_services";
import { CURRENT_SEASON } from "@/app/dramaafera/_constants/seasons";
import { getSessionResults, refreshSessionResults } from "@/app/dramaafera/_actions/seasonActions";
import ListaCweliDialog from "./ListaCweliDialog";
import type { ListaCweliDisplayEntry } from "@/app/dramaafera/_services/gameSessionList/types";
import { buildSessionSummary, mergeSessionGames } from "@/app/dramaafera/_utils/sessionSummary";

import { startLiveSessionRefresh } from "../_utils/liveSessionRefresh";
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

    const [showListaCweli, setShowListaCweli] = useState(false);
    const [availableDates, setAvailableDates] = useState<Pick<GameDateEntry, "date" | "displayDate">[]>(initialDates);
    const latestDate = availableDates[0]?.date ?? "";
    const [selectedDate, setSelectedDate] = useState(latestDate);
    const [resultsData, setResultsData] = useState(initialResults);
    const [dataLoading, setDataLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastUpdateTime, setLastUpdateTime] = useState<Date | null>(null);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const requestId = useRef(0);

    const fetchResultsData = useCallback(async (date: string, current?: SessionSummary | null) => {
        const id = ++requestId.current;
        const isAutoRefresh = current !== undefined;
        setIsRefreshing(isAutoRefresh);
        setDataLoading(!isAutoRefresh);
        setError(null);
        try {
            let data: SessionSummary;
            let resultDate = date;
            if (current === undefined) {
                data = await getSessionResults(date, seasonId);
            } else {
                const update = await refreshSessionResults(date, seasonId, current?.games.at(-1)?.id ?? null);
                if (!update || id !== requestId.current) return;
                resultDate = update.date;
                const merged = mergeSessionGames(resultDate === date ? current : null, update.recent);
                data = merged
                    ? buildSessionSummary(resultDate, seasonId, merged)
                    : await getSessionResults(resultDate, seasonId);
            }
            if (id === requestId.current) {
                if (resultDate !== date) {
                    setAvailableDates(dates => [
                        { date: resultDate, displayDate: data.displayDate },
                        ...dates.filter(entry => entry.date !== resultDate),
                    ]);
                    setSelectedDate(resultDate);
                    setShowHighlights(false);
                }
                setResultsData(data);
                setLastUpdateTime(new Date());
            }
        } catch (err) {
            if (id === requestId.current) {
                console.error('Błąd pobierania wyników:', err);
                setError("Nie udało się pobrać wyników. Spróbuj ponownie później.");
                if (!isAutoRefresh) setResultsData(null);
            }
        } finally {
            if (id === requestId.current) {
                setDataLoading(false);
                setIsRefreshing(false);
            }
        }
    }, [seasonId]);

    const refresh = useEffectEvent(() => fetchResultsData(selectedDate, resultsData));
    const followsLatestSession = selectedDate === latestDate;
    useEffect(() => {
        if (seasonId !== CURRENT_SEASON || !followsLatestSession || dataLoading) return;

        return startLiveSessionRefresh(() => refresh());
    }, [seasonId, followsLatestSession, dataLoading]);

    const handleDateChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setShowHighlights(false);
        setSelectedDate(event.target.value);
        fetchResultsData(event.target.value);
    };

    return (
        <div className="min-h-screen rounded-xl bg-zinc-900/50 text-white container mx-auto px-4 py-8">
            <div className="max-w-7xl mx-auto mb-8">
                <div className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2 gap-y-3 mb-2 lg:grid-cols-[1fr_auto_1fr]">
                    <button type="button" onClick={() => setShowListaCweli(true)} aria-haspopup="dialog"
                        className="col-start-1 row-start-1 min-h-11 justify-self-start rounded-lg border border-yellow-500/50 bg-yellow-500/10 px-2 py-2 text-sm font-semibold text-yellow-300 hover:bg-yellow-500/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400 sm:px-4">
                        Lista cweli
                    </button>
                    <div className="contents lg:col-start-2 lg:row-start-1 lg:flex lg:items-center lg:justify-center lg:gap-3">
                        <h1 className="col-start-2 row-start-1 justify-self-center text-lg min-[380px]:text-2xl sm:text-4xl font-bold text-white whitespace-nowrap">
                            Wyniki dnia
                        </h1>
                        {availableDates.length > 0 && <select
                            value={selectedDate}
                            onChange={handleDateChange}
                            aria-label="Wybierz datę wyników"
                            className="col-span-3 row-start-2 justify-self-center bg-zinc-800 border border-gray-600 rounded-lg px-4 py-2 text-white text-xl sm:text-2xl font-bold focus:outline-none focus:ring-2 focus:ring-blue-500 font-barlow hover:bg-zinc-700 transition-colors cursor-pointer"
                            style={{ minWidth: '200px' }}
                        >
                            {availableDates.map((item) => (
                                <option key={item.date} value={item.date} className="font-barlow text-base">
                                    {item.displayDate}
                                </option>
                            ))}
                        </select>}
                    </div>
                    <label className="col-span-3 row-start-3 justify-self-end sm:col-span-1 sm:col-start-3 sm:row-start-1 inline-flex min-h-11 items-center gap-1.5 sm:gap-2 rounded-lg border border-zinc-700 bg-zinc-800/80 px-2 sm:px-3 py-2 text-[10px] sm:text-sm text-zinc-200 whitespace-nowrap cursor-pointer hover:bg-zinc-700/80 focus-within:ring-2 focus-within:ring-blue-400">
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
                {seasonId === CURRENT_SEASON && selectedDate && selectedDate === latestDate && (
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                        <div className={`w-2 h-2 rounded-full ${isRefreshing ? 'bg-yellow-400 animate-pulse' : 'bg-green-400'}`}></div>
                        <span>
                            {isRefreshing ? 'Odświeżanie...' : lastUpdateTime ? `Ostatnia aktualizacja: ${lastUpdateTime.toLocaleTimeString('pl-PL')}` : 'Auto-odświeżanie w środy, 17:50–22:30 (czas polski)'}
                        </span>
                    </div>
                )}
            </div>

            {showListaCweli && <ListaCweliDialog lists={listaCweli} seasonId={seasonId} onClose={() => setShowListaCweli(false)} />}
            {!availableDates.length && <p className="py-12 text-center text-lg text-gray-400">Brak dostępnych wyników</p>}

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
            {resultsData && !dataLoading && resultsData.players.length > 0 && (
                <div className="max-w-7xl mx-auto bg-zinc-900/80 rounded-xl p-3 sm:p-8">
                    <PlayerTable
                        players={resultsData.players}
                        reversedGames={resultsData.games}
                        detailedGames={resultsData.detailedGames}
                        date={selectedDate}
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
                        date={selectedDate}
                        colorblindMode={colorblindMode}
                        hideZeroStats={true}
                        seasonId={seasonId}
                    />

                    {showHighlights && <SessionHighlightsDialog session={resultsData} seasonId={seasonId} onClose={() => setShowHighlights(false)} />}
                </div>
            )}

            {/* Brak wyników gier */}
            {resultsData && !dataLoading && resultsData.players.length === 0 && (
                <div className="max-w-2xl mx-auto">
                    <div className="bg-gray-800/50 rounded-xl p-6 text-center">
                        <p className="text-gray-300 text-lg">Brak gier dla wybranej daty</p>
                    </div>
                </div>
            )}

        </div>
    );
}
