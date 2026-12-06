import { readFileSync } from 'node:fs';
import { exportCfgDocument, parseCfgDocument, validateCfgValue } from './cfgDocument';
import { resolveEditorField } from './editorFields';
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
