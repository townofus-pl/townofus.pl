import type { GameSummary, UIGameData } from '../_services/games/types';
import { normalizeRoleName, getRoleColor, determineTeam, formatDisplayDate } from './gameUtils';

export interface SessionPlayer {
  name: string;
  avatar: string;
  games: number;
  wins: number;
  loses: number;
  winRatio: number;
  results: Array<'W' | 'L' | null>;
}

export interface SessionRole {
  name: string;
  displayName: string;
  color: string;
  team: string;
  games: number;
  wins: number;
  loses: number;
  winRatio: number;
  results: Array<'W' | 'L' | null>;
}

export interface SessionSummary {
  date: string;
  displayDate: string;
  players: SessionPlayer[];
  roles: SessionRole[];
  games: GameSummary[];
  detailedGames: Array<UIGameData | null>;
  crewmateWins: number;
  impostorWins: number;
  neutralWins: number;
}

export type SessionGames = Pick<SessionSummary, 'games' | 'detailedGames'>;

export const SESSION_REFRESH_GAME_LIMIT = 3;

export function mergeSessionGames(current: SessionSummary | null, recent: SessionGames): SessionGames | null {
  if (recent.games.length < SESSION_REFRESH_GAME_LIMIT) return recent;

  const oldestRecentId = recent.games[0].id;
  const overlap = current?.games.findIndex(game => game.id === oldestRecentId) ?? -1;
  // Without a shared round we cannot tell whether there are games missing between the snapshots.
  if (!current || overlap < 0) return null;

  return {
    games: [
      ...current.games.slice(0, overlap),
      ...recent.games.map((game, index) => ({ ...game, gameNumber: overlap + index + 1 })),
    ],
    detailedGames: [...current.detailedGames.slice(0, overlap), ...recent.detailedGames],
  };
}

export function buildSessionSummary(
  date: string,
  season: number,
  { games, detailedGames }: SessionGames,
): SessionSummary {
  const displayDate = formatDisplayDate(date);
  // Player stats
  const playerMap = new Map<string, SessionPlayer>();
  detailedGames.forEach((game, gameIdx) => {
    if (!game?.detailedStats?.playersData) return;
    game.detailedStats.playersData.forEach((player) => {
      if (!playerMap.has(player.nickname)) {
        playerMap.set(player.nickname, {
          name: player.nickname,
          avatar: `/images/avatars/${player.nickname}.png`,
          games: 0,
          wins: 0,
          loses: 0,
          winRatio: 0,
          results: Array(games.length).fill(null) as Array<'W' | 'L' | null>,
        });
      }
      const stats = playerMap.get(player.nickname)!;
      stats.games++;
      if (player.win) {
        stats.wins++;
        stats.results[gameIdx] = 'W';
      } else {
        stats.loses++;
        stats.results[gameIdx] = 'L';
      }
    });
  });

  const players: SessionPlayer[] = Array.from(playerMap.values())
    .map((p) => ({
      ...p,
      winRatio: p.games > 0 ? Math.round((p.wins / p.games) * 10000) / 100 : 0,
    }))
    .sort((a, b) => {
      if (b.winRatio !== a.winRatio) return b.winRatio - a.winRatio;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return a.name.localeCompare(b.name);
    });

  // Role stats
  const roleMap = new Map<string, SessionRole>();
  detailedGames.forEach((game, gameIdx) => {
    if (!game?.detailedStats?.playersData) return;
    game.detailedStats.playersData.forEach((player) => {
      // Use the initial role (index 0) for per-role session stats.
      // Intentional: we track what role a player *started* as, not their final role
      // after a potential transformation (e.g. Plaguebearer → Pestilence).
      // Consistent with generateRoleRankingStats which uses player.role (also initial/primary).
      const roleName =
        player.roleHistory && player.roleHistory.length > 0
          ? player.roleHistory[0]
          : player.role || 'Unknown';

      if (!roleMap.has(roleName)) {
        roleMap.set(roleName, {
          name: roleName,
          displayName: normalizeRoleName(roleName, season),
          color: getRoleColor(roleName, season),
          team: determineTeam([roleName], season),
          games: 0,
          wins: 0,
          loses: 0,
          winRatio: 0,
          results: Array(games.length).fill(null) as Array<'W' | 'L' | null>,
        });
      }
      const stats = roleMap.get(roleName)!;
      stats.games++;
      if (player.win) {
        stats.wins++;
        stats.results[gameIdx] = 'W';
      } else {
        stats.loses++;
        stats.results[gameIdx] = 'L';
      }
    });
  });

  const roles: SessionRole[] = Array.from(roleMap.values())
    .map((r) => ({
      ...r,
      winRatio:
        r.games > 0 ? Math.round((r.wins / r.games) * 10000) / 100 : 0,
    }))
    .sort((a, b) => {
      if (b.winRatio !== a.winRatio) return b.winRatio - a.winRatio;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return a.displayName.localeCompare(b.displayName);
    });

  // Win counts
  let crewmateWins = 0;
  let impostorWins = 0;
  let neutralWins = 0;
  detailedGames.forEach((game) => {
    if (!game) return;
    if (game.winner === 'Crewmate') crewmateWins++;
    else if (game.winner === 'Impostor') impostorWins++;
    else neutralWins++;
  });

  return {
    date,
    displayDate,
    players,
    roles,
    games,
    detailedGames,
    crewmateWins,
    impostorWins,
    neutralWins,
  };
}
