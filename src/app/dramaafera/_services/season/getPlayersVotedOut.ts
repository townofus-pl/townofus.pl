import { getDatabaseClient } from '../db';
import { CURRENT_SEASON } from '@/app/dramaafera/_constants/seasons';
import { determineTeam } from '@/app/dramaafera/_utils/gameUtils';
import { Teams } from '@/constants/teams';

export interface PlayerVotedOut {
    playerId: number;
    name: string;
    count: number;
    crewmate: number;
    nonCrewmate: number;
}

export async function getPlayersVotedOut(seasonId = CURRENT_SEASON): Promise<PlayerVotedOut[]> {
    const prisma = await getDatabaseClient();
    if (!prisma) return [];

    // Match the profile's timesVotedOut: a unique vote leader in a non-tied meeting.
    const rows = await prisma.$queryRaw<{ playerId: number; name: string; count: number; roleName: string | null }[]>`
        WITH season_games AS (
            SELECT id FROM games WHERE season = ${seasonId} AND deletedAt IS NULL
        ), participants AS (
            SELECT DISTINCT gps.playerId
            FROM game_player_statistics gps JOIN season_games g ON g.id = gps.gameId
        ), vote_counts AS (
            SELECT m.id AS meetingId, v.targetId, COUNT(*) AS votes
            FROM season_games g JOIN meetings m ON m.gameId = g.id
            JOIN meeting_votes v ON v.meetingId = m.id
            WHERE m.deletedAt IS NULL AND m.wasTie = 0
            GROUP BY m.id, v.targetId
        ), leaders AS (
            SELECT meetingId, targetId, votes,
                MAX(votes) OVER (PARTITION BY meetingId) AS maximum FROM vote_counts
        ), exiles AS (
            SELECT meetingId, MAX(targetId) AS playerId FROM leaders
            WHERE votes = maximum GROUP BY meetingId HAVING COUNT(*) = 1
        ), totals AS (
            SELECT e.playerId,
                (SELECT r.roleName FROM player_roles r
                 WHERE r.gamePlayerStatisticsId = gps.id ORDER BY r."order" DESC LIMIT 1) AS roleName,
                COUNT(*) AS count
            FROM exiles e JOIN meetings m ON m.id = e.meetingId
            JOIN game_player_statistics gps ON gps.gameId = m.gameId AND gps.playerId = e.playerId
            GROUP BY e.playerId, roleName
        )
        SELECT p.id AS playerId, p.name, COALESCE(t.count, 0) AS count, t.roleName
        FROM participants s JOIN players p ON p.id = s.playerId AND p.deletedAt IS NULL
        LEFT JOIN totals t ON t.playerId = p.id
        ORDER BY count DESC, p.name COLLATE NOCASE ASC, p.id ASC
    `;
    const players = new Map<number, PlayerVotedOut>();
    for (const row of rows) {
        const player = players.get(row.playerId) ?? { playerId: row.playerId, name: row.name, count: 0, crewmate: 0, nonCrewmate: 0 };
        player.count += row.count;
        if (determineTeam(row.roleName ?? '', seasonId) === Teams.Crewmate) player.crewmate += row.count;
        else player.nonCrewmate += row.count;
        players.set(row.playerId, player);
    }
    return [...players.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'pl') || a.playerId - b.playerId);
}
