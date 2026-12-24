import { readFileSync } from 'node:fs';
import { exportCfgDocument, parseCfgDocument, validateCfgValue } from './cfgDocument';
import { resolveEditorField } from './editorFields';
import { canonicalEnumValue } from '../../_utils/miraConfig';
import { upgradeMiraPreset } from './upgradeMiraPreset';

test('upgrades the 1.7.3 reference preset and exports beta2 option tokens', () => {
    const old = parseCfgDocument(readFileSync('public/settings/mira.cfg', 'utf8'));
    const template = parseCfgDocument(readFileSync('public/settings/mira-1.7.9-beta2.cfg', 'utf8'));
    const { document, omitted } = upgradeMiraPreset(old, template);
    expect(document.fields.filter(field => validateCfgValue(field, field.value))).toEqual([]);
    const revive = document.fields.find(field => field.key === 'ReviveMode')!;
    expect(revive.options).toContain(revive.value);
    expect(exportCfgDocument(document, { [revive.id]: 'GroupRevive' })).toContain('ReviveMode = GroupRevive');
    const shy = document.fields.find(field => field.key === 'ShyAlwaysVisibleInCamoComms')!;
    expect(resolveEditorField(shy)).toMatchObject({ category: 'modifiers', mapped: true });
    expect(omitted.some(field => field.key === 'FootprintInterval')).toBe(true);
});

test.each(['mira.cfg', 'mira-1.7.9-beta2.cfg'])('upgrades %s to 1.8.0 and keeps every value', (file) => {
    const old = parseCfgDocument(readFileSync(`public/settings/${file}`, 'utf8'));
    const template = parseCfgDocument(readFileSync('public/settings/mira-1.8.0.cfg', 'utf8'));
    const { document, omitted } = upgradeMiraPreset(old, template);
    expect(document.fields.filter(field => validateCfgValue(field, field.value))).toEqual([]);
    const upgraded = new Map(document.fields.map(field => [field.id, field.value]));
    for (const field of old.fields.filter(field => upgraded.has(field.id) && !omitted.includes(field))) {
        expect([field.key, upgraded.get(field.id)]).toEqual([field.key, canonicalEnumValue(field.section, field.key, field.value)]);
    }
    expect(document.fields.find(field => field.key === 'NeutralAlignmentGuessing')!.value).toBe('Off');
});

test('does not turn on a role that only has dead odds in the old preset', () => {
    const template = parseCfgDocument(readFileSync('public/settings/mira-1.8.0.cfg', 'utf8'));
    const odds = (document: typeof template) => document.fields
        .filter(field => field.key.endsWith('.SoulCollectorRole')).map(field => field.value);

    const league = upgradeMiraPreset(parseCfgDocument(readFileSync('public/settings/mira.cfg', 'utf8')), template);
    expect(odds(league.document)).toEqual(['0', '0']);
    expect(league.omitted.map(field => field.key)).toContain('Chance TownOfUs.Roles.Neutral.SoulCollectorRole');

    // Odds with the comment are real.
    const enabled = parseCfgDocument(template.lines.map(({ text }) => text
        .replace('Num TownOfUs.Roles.Neutral.SoulCollectorRole = 0', 'Num TownOfUs.Roles.Neutral.SoulCollectorRole = 1')
        .replace('Chance TownOfUs.Roles.Neutral.SoulCollectorRole = 0', 'Chance TownOfUs.Roles.Neutral.SoulCollectorRole = 50')).join('\n'));
    expect(odds(upgradeMiraPreset(enabled, template).document)).toEqual(['1', '50']);

    // A file with no comments at all gives no evidence, so every value stays.
    const bare = parseCfgDocument(enabled.lines.map(({ text }) => text).filter(text => !text.startsWith('#')).join('\n'));
    const kept = upgradeMiraPreset(bare, template);
    expect(odds(kept.document)).toEqual(['1', '50']);
    expect(kept.omitted).toEqual([]);
});
