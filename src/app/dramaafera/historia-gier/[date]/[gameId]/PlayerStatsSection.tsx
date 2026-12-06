"use client";

import { useState } from 'react';
import type { UIPlayerData } from '../../../_services/games/types';
import PlayerStatsCard from '@/app/dramaafera/_components/PlayerStatsCard';

interface PlayerStatsSectionProps {
    playersData: UIPlayerData[];
    maxTasks: number;
    seasonId: number;
}

type SortType = 'points' | 'alphabetical';

export function PlayerStatsSection({ playersData, maxTasks, seasonId }: PlayerStatsSectionProps) {
    const [sortType, setSortType] = useState<SortType>('points');

    const sortedPlayers = [...playersData].sort((a, b) => {
        if (sortType === 'points') {
            return b.totalPoints - a.totalPoints;
        } else {
            return a.nickname.localeCompare(b.nickname);
        }
    });

    return (
        <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-3xl font-bold">📊 Statystyki Graczy</h2>
                <div className="flex gap-2">
                    <button
                        onClick={() => setSortType('points')}
                        className={`px-4 py-2 rounded-lg transition-colors ${
                            sortType === 'points'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                    >
                        Standardowo
                    </button>
                    <button
                        onClick={() => setSortType('alphabetical')}
                        className={`px-4 py-2 rounded-lg transition-colors ${
                            sortType === 'alphabetical'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                    >
                        Alfabetycznie
                    </button>
                </div>
            </div>
            <div className="space-y-4">
                {sortedPlayers.map((player, index) => (
                    <PlayerStatsCard key={index} player={player} maxTasks={maxTasks} seasonId={seasonId} />
                ))}
            </div>
        </div>
    );
}
