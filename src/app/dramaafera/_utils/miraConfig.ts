// Reading a TOU-Mira BepInEx `.cfg`.
//
// Extracted from `changelog/mira/page.tsx`, which had the only working parser embedded in a page
// component. The role pages need the same thing, and a second copy would drift exactly the way
// the four role→icon maps already had. See #317.

import { findDeadCfgEntries } from './deadCfgEntries';
import { enumMemberName, updateSettingValue } from './settingsParser';
import { MIRA_ROLE_SETTINGS, type MiraRoleSetting } from '@/roles/_generated/miraSettings';
import { MIRA_GLOBAL_SETTINGS } from '@/roles/_generated/miraGlobalSettings';
import { SettingTypes, type Setting } from '@/constants/settings';
import type { Modifier } from '@/constants/rolesAndModifiers';
import { MiraRoles } from '@/mira';

function isHideAndSeekSection(name: string): boolean {
    return name.split('.').some((part) => part === 'HideAndSeek' || /^Hns/i.test(part));
}

interface CfgEntry {
    key: string;
    value: string;
}

export interface CfgSection {
    name: string;
    entries: CfgEntry[];
}

/** Case-, space- and accent-insensitive key. `KillCooldown` and `Kill Cooldown` both collapse to `killcooldown`. */
export function normalizeLookupKey(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '');
}

/** `TownOfUs.Options.Roles.Crewmate.SheriffOptions` → `Sheriff`. */
export function stripConfigAffixes(value: string): string {
    return value
        .replace(/Options$/i, '')
        .replace(/Modifier$/i, '')
        .replace(/Role$/i, '')
        .replace(/Tou$/i, '');
}

// One-entry memo. The settings page resolves 79 roles and 37 modifiers against the same ~100 KB
// config in a single render, and re-parsing it 114 times is pure waste. Keyed on string identity,
// so a new upload misses and re-parses.
let lastParsedContent: string | null = null;
let lastParsedSections: CfgSection[] = [];

/** Every entry in the file. A tool that rewrites the file needs the dead entries too. */
export function parseRawCfgSections(content: string): Array<{ name: string; entries: Array<CfgEntry & { commented: boolean }> }> {
    const sections: ReturnType<typeof parseRawCfgSections> = [];
    let commented = false;

    for (const raw of content.split(/\r?\n/)) {
        const line = raw.trim();
        if (line.startsWith('# Default value:')) commented = true;
        if (!line || line.startsWith('#')) continue;

        if (line.startsWith('[') && line.endsWith(']')) {
            sections.push({ name: line.slice(1, -1).trim(), entries: [] });
            commented = false;
            continue;
        }

        const eq = line.indexOf('=');
        if (eq === -1 || sections.length === 0) continue;

        sections[sections.length - 1].entries.push({
            key: line.slice(0, eq).trim(),
            value: line.slice(eq + 1).trim(),
            commented,
        });
        commented = false;
    }

    return sections;
}

/** The settings that the file sets, without the dead entries (see `findDeadCfgEntries`). */
export function parseCfgSections(content: string): CfgSection[] {
    if (content === lastParsedContent) return lastParsedSections;

    const raw = parseRawCfgSections(content);
    const dead = findDeadCfgEntries(
        raw.flatMap(({ name, entries }) => entries.map((entry) => ({ name, entry }))),
        ({ name }) => name,
        ({ entry }) => entry.commented,
    );
    const deadEntries = new Set([...dead].map(({ entry }) => entry));

    lastParsedContent = content;
    lastParsedSections = raw.map(({ name, entries }) => ({
        name,
        entries: entries.filter((entry) => !deadEntries.has(entry)).map(({ key, value }) => ({ key, value })),
    }));
    return lastParsedSections;
}

/**
 * The settings a `.cfg` records for one role, keyed by the label TOU-Mira itself uses.
 *
 * The bridge is generated from the mod source (`MIRA_ROLE_SETTINGS`), not guessed: the option
 * attribute in the C# carries the locale key, the property name is the `.cfg` key, and
 * `en_US.xml` turns the locale key into a label. Matching on the hand-written labels in
 * `src/mira/roles` only reached 41%, because those were transcribed by hand and had drifted —
 * the source says "Can Shoot Neutral Benign Roles", the registry says "Can Shot". See #317.
 *
 * Two sources, because the config splits them:
 *   [Roles]                                       `Num`/`Chance <FQN>` — how often it appears
 *   [TownOfUs.Options.Roles.<Team>.<Role>Options] everything else, keyed by property name
 */
export function getMiraRoleSettings(cfgContent: string, roleName: string): Record<string, string> {
    const sections = parseCfgSections(cfgContent);
    const roleToken = normalizeLookupKey(stripConfigAffixes(roleName));
    const out: Record<string, string> = {};

    const declared = MIRA_ROLE_SETTINGS[roleName] ?? [];
    const labelByCfgKey = new Map(declared.map((d) => [normalizeLookupKey(d.cfgKey), d.label]));

    for (const section of sections) {
        if (isHideAndSeekSection(section.name)) continue;
        if (section.name === 'Roles') {
            for (const entry of section.entries) {
                const m = entry.key.match(/^(Num|Chance)\s+(.+)$/);
                if (!m) continue;
                if (isHideAndSeekSection(m[2])) continue;
                const token = normalizeLookupKey(stripConfigAffixes(m[2].split('.').at(-1) ?? ''));
                if (token !== roleToken) continue;
                out[m[1] === 'Chance' ? 'Probability Of Appearing' : 'Maximum'] = entry.value;
            }
            continue;
        }

        if (!section.name.includes('.Roles.')) continue;
        const sectionToken = normalizeLookupKey(stripConfigAffixes(section.name.split('.').at(-1) ?? ''));
        if (sectionToken !== roleToken) continue;

        for (const entry of section.entries) {
            const label = labelByCfgKey.get(normalizeLookupKey(entry.key));
            if (label) out[label] = entry.value;
        }
    }

    return out;
}

/**
 * A TOU-Mira role's settings in the shape `SettingsList` already renders, so the role page needs
 * no new component.
 *
 * Labels, types and values come from generated data plus the live `.cfg`. Registry descriptions
 * supplement options without generated enum labels, matched by exact label only.
 * The hand-written settings were a transcription that had already drifted:
 * a typo in four labels, 55 entries describing options the mod no longer has, and no way to
 * match 59% of config keys. See #317.
 */
export function buildMiraRoleSettings(cfgContent: string, roleName: string): Record<string, Setting> {
    const values = getMiraRoleSettings(cfgContent, roleName);
    const declared = MIRA_ROLE_SETTINGS[roleName] ?? [];
    const registrySettings = MiraRoles.find((role) => role.name === roleName)?.settings;
    const out: Record<string, Setting> = {};

    // Probability first, so it heads the list as it does for legacy roles.
    const chance = values['Probability Of Appearing'];
    if (chance !== undefined) {
        out['Probability Of Appearing'] = {
            value: Number(chance),
            type: SettingTypes.Percentage,
        };
    }

    for (const def of declared) {
        const raw = values[def.label];
        if (raw === undefined) continue;

        const type = SettingTypes[def.type];
        // Some options (room ids, or a count with 0 = Off) have no labels in the generated source.
        // Reuse only exact-label descriptions.
        const description = valueLabels(def, registrySettings?.[def.label]?.description);
        out[def.label] = {
            value: updateSettingValue(type, enumMemberName(raw, def.names, def.numberNames)),
            type,
            ...(description ? { description } : {}),
        } as Setting;
    }

    return out;
}

/**
 * Gives an enum value the same form, its member name, in an old (`2`) and a new (`GroupRevive`)
 * config, so a comparison sees no change between them. `sectionName` is the cfg section of a role, `key` the
 * option. Anything that is not a known enum name comes back unchanged.
 */
export function canonicalEnumValue(sectionName: string, key: string, value: string): string {
    const def = findGeneratedSetting(sectionName, key);
    return enumMemberName(value, def?.names, def?.numberNames);
}

/**
 * The generated settings of one cfg section, from the TOU-Mira source. Role sections come from
 * MIRA_ROLE_SETTINGS (matched by role name). All other sections (maps, game mechanics, role list,
 * modifiers) come from MIRA_GLOBAL_SETTINGS (matched by the exact section name).
 */
export function findGeneratedSettings(sectionName: string): readonly MiraRoleSetting[] | undefined {
    if (!sectionName.includes('.Roles.')) return MIRA_GLOBAL_SETTINGS[sectionName];
    const roleToken = normalizeLookupKey(stripConfigAffixes(sectionName.split('.').at(-1) ?? ''));
    for (const [role, defs] of Object.entries(MIRA_ROLE_SETTINGS)) {
        if (normalizeLookupKey(role) === roleToken) return defs;
    }
    return undefined;
}

/** One generated setting, by cfg section and key. `undefined` when the source does not declare it. */
export function findGeneratedSetting(sectionName: string, key: string): MiraRoleSetting | undefined {
    const keyToken = normalizeLookupKey(key);
    return findGeneratedSettings(sectionName)?.find((d) => normalizeLookupKey(d.cfgKey) === keyToken);
}

/**
 * Label per value of one option. For an enum the key is the member name, and a member with no label
 * shows its name. `registryLabels` are the hand-written labels in src/mira. They use the old
 * numbers, so for an enum they go through the member that each number means.
 */
export function valueLabels(
    def: MiraRoleSetting | undefined,
    registryLabels?: Record<string, string>,
): Record<string, string> | undefined {
    if (!def?.names) return def?.description ?? registryLabels;
    const numbers = def.numberNames ?? def.names;
    return Object.fromEntries(def.names.map((name) =>
        [name, def.description?.[name] ?? registryLabels?.[numbers.indexOf(name)] ?? name]));
}

/** A BepInEx config always opens its role block with a `[Roles]` section. */
export function looksLikeMiraConfig(content: string): boolean {
    return /^\s*\[Roles\]\s*$/m.test(content);
}

/** A modifier's own options, matched by .cfg key. The registry adds only what has the same label. */
export function buildMiraModifierSettings(cfgContent: string, modifier: Modifier): Record<string, Setting> {
    const registry = Object.entries(modifier.settings);
    const out: Record<string, Setting> = {};
    const token = normalizeLookupKey(modifier.name);

    for (const section of parseCfgSections(cfgContent)) {
        if (!section.name.includes('.Modifiers.') || isHideAndSeekSection(section.name)) continue;
        if (normalizeLookupKey(stripConfigAffixes(section.name.split('.').at(-1) ?? '')) !== token) continue;

        for (const entry of section.entries) {
            const def = findGeneratedSetting(section.name, entry.key);
            const [registryLabel, setting] = registry.find(([name]) =>
                normalizeLookupKey(name) === normalizeLookupKey(def?.label ?? entry.key)) ?? [];
            const label = def?.label ?? registryLabel ?? entry.key.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
            const type = def ? SettingTypes[def.type] : setting?.type ?? (/^(true|false)$/i.test(entry.value)
                ? SettingTypes.Boolean : Number.isNaN(Number(entry.value.replace(',', '.')))
                    ? SettingTypes.Text : SettingTypes.Number);
            const description = valueLabels(def, setting?.description);
            out[label] = {
                type,
                value: updateSettingValue(type, enumMemberName(entry.value, def?.names, def?.numberNames)),
                ...(description ? { description } : {}),
            } as Setting;
        }
    }
    return out;
}

/**
 * Appearance odds for every modifier, keyed by normalised name.
 *
 * Modifiers are not in `[Roles]` — TOU-Mira puts them in the per-team `*ModifierOptions`
 * sections as `<Name>Chance` and `<Name>Amount`. One pass over the config rather than a scan
 * per modifier.
 *
 * A modifier's own options are read separately by `buildMiraModifierSettings`.
 */
export function getMiraModifierOdds(cfgContent: string): Map<string, { chance?: number; amount?: number }> {
    const odds = new Map<string, { chance?: number; amount?: number }>();

    for (const section of parseCfgSections(cfgContent)) {
        if (isHideAndSeekSection(section.name)) continue;
        if (!/ModifierOptions$/.test(section.name)) continue;

        for (const entry of section.entries) {
            const match = entry.key.match(/^(.*?)(Chance|Amount)$/);
            if (!match) continue;

            const token = normalizeLookupKey(match[1]);
            const parsed = Number(entry.value);
            if (!token || Number.isNaN(parsed)) continue;

            const field = match[2].toLowerCase();
            odds.set(token, { ...(odds.get(token) ?? {}), [field]: parsed });

            // A few modifiers are declared per team — ImpOverclockerChance / NeutOverclockerChance
            // — while the registry knows one "Overclocker". Index the bare name too, keeping the
            // higher of the two so a modifier enabled for either side shows as enabled. An exact
            // key always wins, because it is written last only if it exists.
            const bare = token.replace(/^(imp|neut)/, '');
            if (bare !== token && bare) {
                const previous = odds.get(bare) ?? {};
                const merged = Math.max(previous[field as 'chance' | 'amount'] ?? 0, parsed);
                odds.set(bare, { ...previous, [field]: merged });
            }
        }
    }

    return odds;
}

/**
 * Whether the uploaded pair can be diffed as TOU:Mira.
 *
 * Both sides have to be configs. Right after the first `.cfg` of a season `old` is still the
 * previous era's legacy `.txt`, and diffing a config against that yields nothing — so that case
 * falls through to the committed snapshot instead of rendering an empty changelog.
 */
export function pickMiraPair(
    current: string | null,
    old: string | null,
): { current: string; old: string } | null {
    if (!current || !old) return null;
    if (!looksLikeMiraConfig(current) || !looksLikeMiraConfig(old)) return null;
    return { current, old };
}
