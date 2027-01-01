# v2 ingest: action → counter mapping

Resolution artifact for [#295](https://github.com/townofus-pl/townofus.pl/issues/295). This is the
spec `api/v2/games/_utils/aggregate.ts` implements.

Verified against `dramaafera-stats-mod` at `669d635` (TOU-Mira `b09079db`) on 2026-09-23 by
walking `CorrectnessChecker` and every site that emits a counted action type (#325). `669d635`
differs from `2e751b7`, the build serving production, only in the mod's docs. Re-verify when the
mod's `game_data.schema.json` or its correctness rules move; a new (type, role) pair rejects the
upload, which is the signal this table is behind.

Re-checked on 2026-11-22 against TOU-Mira `22b145e` (tag `1.7.9-beta2`; `dramaafera-stats-mod` at `cceceb7` as of 2026-11-23):
no role or modifier added or removed, `IdPart` values and the `AbilityType` enum unchanged. Counted
actions were not replayed at runtime; that needs a playtest.

Re-checked on 2026-12-24 against TOU-Mira `736f5af` (tag `1.8.0`): two new roles, `SoulCollector` and
`Death`, both in `src/mira/roles/`. `AbilityType` has one new value, `DeathWin` (`ability_used`). A
Soul Collector who turns into Death is a `role_changed`. A player condemned by Death is a `kill` with
no closed role set, so it needs no new rule. Not replayed at runtime.

TOU-Mira `f774f7b` (tag `1.8.1`) keeps the same role and modifier IDs and `AbilityType` values.
Voting Death out now prevents `DeathWin`. The ingest rules stay the same. A live match still needs verification.

## Ground rules

1. **The mod scores, the server sums.** `totalPoints` = Σ every action's `pointsChange`, full stop.
   No win bonus is added (the `win` action already carries it) and the disconnect clamp arrives
   already applied. Counters are for display only — the ranking reads `totalPoints` alone.
2. **The counter set is frozen at 24.** New statistics are queried from `game_actions`, not added
   as columns. Empirically justified: of the 24, five carry almost all signal and everything below
   `correctGuesses` fires in under 6 % of 11,374 real rows; `incorrectDeputyShoots` has fired once.
3. **`correctMedicShields`/`incorrectMedicShields` are renamed to `correctProtects`/`incorrectProtects`.**
   They collect the Mirrorcaster, the Oracle and the Monarch's knight as well as the Medic, so the
   Medic-specific name was wrong. `protect` is emitted only by the Medic, the Warden, the
   Mirrorcaster and the Oracle's save from ejection; the Mercenary's guard, like the Cleric's and
   the Fairy's, is logged by the mod and never emitted.
4. **An unexpected (type, role) pair rejects the upload**, same as an unknown role. Roles are
   compared by their registry name, never by the raw payload string: the mod sends
   `ICustomRole.IdPart` (`TimeLord`), the registry says `Time Lord`, and a literal comparison
   rejected every Time Lord revive (#325). TOU-Mira is
   never auto-updated, so a new ability can only appear through a deliberate version bump — a
   rejection is the signal that this table needs updating, not a random failure.

## Counter rules by action type

`isCorrect` is three-valued: `true` → the `correct*` counter, `false` → the `incorrect*` counter,
`null` → **neither** (the mod could not classify; it scores nothing and is not the actor's failure).
On `swap` the field may be **absent**, which means the rule declined to score — also neither.

| Action type | Counter | Performer roles that may produce it |
|---|---|---|
| `kill` where `isGuess = true` | `correctGuesses` / `incorrectGuesses` | Vigilante, Doomsayer, any role carrying the Assassin modifier (Double Shot is an add-on to it) |
| `kill` by Deputy | `correctDeputyShoots` / `incorrectDeputyShoots` | Deputy |
| `kill` by Jailor | `correctJailorExecutes` / `incorrectJailorExecutes` | Jailor |
| `kill` by Prosecutor | `correctProsecutes` / `incorrectProsecutes` | Prosecutor |
| `kill` (all other) | `correctKills` / `incorrectKills` | every Impostor role, Sheriff, Officer, Hunter, Veteran, Inquisitor, every Neutral Killing role, any role carrying Crewpostor |
| `protect` | `correctProtects` / `incorrectProtects` | Medic, Warden, Mirrorcaster, Oracle. The Warden's fortify counts as a protect since 2026-10 (Malkiz). The Warden columns stay for pre-Mira seasons, and season-4 rows were folded into the protect columns |
| `knight` | `correctProtects` / `incorrectProtects` | Monarch |
| `revive` | `correctAltruistRevives` / `incorrectAltruistRevives` | Altruist, Time Lord |
| `swap` | `correctSwaps` / `incorrectSwaps` | Swapper |
| `janitor_clean` | `janitorCleans` (flat +1) | Janitor |
| `task_completed` | `completedTasks` (flat +1) | any role that started Crewmate-aligned |
| `round_survived` | `survivedRounds` (flat +1) | any living, still-connected player |
| `role_assigned` | `initialRolePoints` ← this action's `pointsChange` | every player, once |

### Types that map to no counter

Stored in `game_actions`, used for the timeline, and deliberately not aggregated:

`death` · `role_changed` · `vote` · `douse` · `infect` · `bite` · `modifier_gained` ·
`modifier_lost` · `time_rewind` · `body_reported` · `emergency_button` · `ability_used` ·
`vent_use` · `sabotage_started` · `sabotage_fixed` · `win` · `disconnect`

`win` and `disconnect` are read from `players[*].win` and `players[*].disconnected`, not from the
presence of their actions — the mod omits a `disconnect` action when the clamp delta is below its
epsilon, so absence does not mean the player stayed.

### Traps

- **`kill` vs `death`.** `kill` is a kill the player chose to make, **including a Sheriff misfire
  or a Vigilante misguess that kills the guesser themselves** (self-target, scored as incorrect). `death` is
  an unscored mechanical death. Bucketing `death` into a kill counter inflates it.
- **A Doomsayer miss is the one `kill` in which nobody dies.** Since mod `2ec7364` the Doomsayer's
  guesses carry `isGuess`, so both hits and misses land in the guess counters. A miss arrives as
  `kill` with `isGuess: true`, `isCorrect: false`, no `causeOfDeath`, and a `target` who is the
  guessed player — alive. A Vigilante or Assassin miss differs: its `target` is the guesser, who
  dies. Anything reading a `kill` as "the target died" must exclude this case. The miss is
  reported by the Doomsayer's own client, so a player on an older client build reports none, and
  games captured before that mod build contain no misses at all.
- **A reported Vigilante or Assassin misguess moves its target to the guessed player.** Since mod 1.1.0 the mod reads TOU's own misguess RPC (and, for a hit, the guesser's client report). A misguess with
  `guessedRole` or `guessedModifier` has `target` = the guessed player, who is **alive**, and the
  guesser is the one who died. Without either field it has the old shape, `target` = the guesser.
  Both are stored in `detail`. So a `kill` with `isGuess && isCorrect === false` never means "the
  target died": read the guesser's death from `deathsSinceLastMeeting`, not from the target.
- **Votes are not a counter.** `vote` actions stay in `game_actions`. The game page sums them per
  voter (`_countVotes.ts`), each decision counted with `detail.weight` (Mayor, Knight; absent = 1).
- **An Officer can go negative.** A misfire still kills the victim; the mod records it as an
  ordinary `kill` with `isCorrect: false`, taking TOU-Mira's own ruling over the faction table.
- **`round_survived` is not emitted for disconnected players**, so round counts do not sum evenly
  across a roster.
- **`sabotage_started`/`sabotage_fixed` include doors** — closing doors is a sabotage in the game's
  terms and the automatic reopen is its fix.
- **`ability_used` is an open vocabulary** — all `AbilityType` values plus a synthetic
  `ChefServe`, plus whatever TOU-Mira adds next. Never enum-constrain it.
- **`pointsChange` is a C# `float`.** Expect `0.30000001`. Sum wide, round for display, never
  equality-compare.

## The role allow-list

**v1 games use `src/roles/` (60 legacy roles). v2 games use `src/mira/roles/` only.** The two
registries stay separate; there is no union.

`src/mira/roles/` was diffed against the submodule and is **an exact 1:1 match — 79 roles, none
missing, none extra**. As a custom-role allow-list it is already complete and current.

### How a role name resolves

All three gaps this section used to list are closed (`a6218d1`).

- **The registry is era-aware.** `getRoleIndex(season)` picks `src/roles/` (60 legacy) below
  `FIRST_MIRA_SEASON` and `src/mira/roles/` (79 Mira) at or above it. The era comes from the
  game's own season, never from the request.
- **Vanilla and ghost roles are in the index.** `CorrectnessChecker.GetRoleName` falls back to the
  Among Us `RoleTypes` enum for anything that is not an `ICustomRole`, so `Crewmate`, `Impostor`,
  `CrewmateGhost`, `ImpostorGhost` and the space-separated `Neutral Ghost` all resolve. Without
  them v2 would reject every real game.
- **Nothing is silently defaulted.** `isKnownRole` gates the ingest in `aggregate.ts`; an
  unrecognised role rejects the upload rather than being guessed into Crewmate.
- **Separators are collapsed.** The mod sends `ICustomRole.IdPart`, so `findRole` compares on a
  lowercased, non-alphanumeric-stripped form — `Soul Collector`, `SoulCollector` and
  `soul_collector` are the same role.
- The DB stores the modifier as `Lover` while both registries call it `Lovers`; `getModifierColor`
  maps the singular explicitly.

Six of TOU-Mira's IdParts resolve to nothing on purpose — they belong to game modes the mod
physically cannot record, because it gates recording at match-state creation on
`CustomGameModeManager.IsClassic()`.

## The role name is a stable key, not a display string

Historically `performer.role` carried a **translated** name, so a host running the game in another
language emitted names the server could not match — the league's hosts running English was an
undocumented dependency.

Resolved mod-side: the payload now carries the locale-independent `ICustomRole.IdPart`
(`public string IdPart => "Sheriff";`) rather than `MiraLocaleManager.Get(RoleNameLocale)`. The
allow-list is keyed on that, and the host's language no longer matters.
