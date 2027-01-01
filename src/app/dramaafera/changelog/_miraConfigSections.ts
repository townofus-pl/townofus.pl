export function settingId(section: string, key: string): string {
    return JSON.stringify([section, key]);
}
