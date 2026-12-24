import { findDeadCfgEntries } from '../../_utils/deadCfgEntries';
import { canonicalEnumValue } from '../../_utils/miraConfig';
import { exportCfgDocument, parseCfgDocument, validateCfgValue, type CfgDocument } from './cfgDocument';

export function upgradeMiraPreset(source: CfgDocument, template: CfgDocument) {
    const previous = new Map(source.fields.map(field => [field.id, field]));
    const changes: Record<string, string> = {};
    const dead = findDeadCfgEntries(source.fields, field => field.section, field => field.defaultValue !== undefined);
    for (const field of template.fields) {
        const old = previous.get(field.id);
        if (!old || dead.has(old)) continue;

        const value = field.options ? canonicalEnumValue(field.section, field.key, old.value) : old.value;
        const error = validateCfgValue(field, value);
        if (error) throw new Error(`Nie można przenieść ustawienia „${field.key}” (${old.value}). ${error}`);
        changes[field.id] = value;
        previous.delete(field.id);
    }

    return {
        document: parseCfgDocument(exportCfgDocument(template, changes)),
        omitted: [...previous.values()],
    };
}
