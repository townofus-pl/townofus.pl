/**
 * BepInEx keeps the entries that no plugin uses any more, but writes them without the
 * `# Default value` comment. Such a value is dead: `mira.cfg` still has 50% for the first Soul
 * Collector, and TOU-Mira 1.8.0 has a new role with the same key.
 *
 * A 1.8.0 file has no comments in the whole [Roles] section, and some presets have none at all. So
 * an entry is dead only when its neighbours have the comment.
 */
export function findDeadCfgEntries<T>(
    entries: readonly T[],
    sectionOf: (entry: T) => string,
    hasComment: (entry: T) => boolean,
): Set<T> {
    const roles = entries.filter((entry) => sectionOf(entry) === 'Roles');
    const options = entries.filter((entry) => sectionOf(entry) !== 'Roles');
    return new Set([roles, options].flatMap((group) =>
        group.some(hasComment) ? group.filter((entry) => !hasComment(entry)) : []));
}
