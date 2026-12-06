import { findGeneratedSetting } from '../../_utils/miraConfig';
import { exportCfgDocument, parseCfgDocument, validateCfgValue, type CfgDocument } from './cfgDocument';

export function upgradeMiraPreset(source: CfgDocument, template: CfgDocument) {
    const previous = new Map(source.fields.map(field => [field.id, field]));
    const changes: Record<string, string> = {};
    for (const field of template.fields) {
        const old = previous.get(field.id);
        if (!old) continue;

        const names = findGeneratedSetting(field.section, field.key)?.names;
        const value = field.options && /^\d+$/.test(old.value) && !field.options.includes(old.value)
            ? names?.[Number(old.value)] ?? old.value : old.value;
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
