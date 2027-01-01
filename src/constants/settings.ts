export enum SettingTypes {
    Percentage = 'percentage',
    Time = 'time',
    Boolean = 'boolean',
    Number = 'number',
    Text = 'text',
    Multiplier = 'multiplier',
}

export enum RolesAfterDeath {
    Jester = 'Jester',
    Amnesiac = 'Amnesiac',
    Crewmate = 'Crewmate',
    Survivor = 'Survivor',
}

export enum Distances {
    Short = 'Short',
    Medium = 'Medium',
    Long = 'Long',
}

/** `description`: a label per value. The key is the number, or the member name of an enum value. */
export type Setting = {
    value: number,
    type: SettingTypes.Percentage | SettingTypes.Time | SettingTypes.Number | SettingTypes.Multiplier,
    description?: Record<string, string>
} | {
    value: boolean,
    type: SettingTypes.Boolean,
    description?: Record<string, string>
} | {
    value: string,
    type: SettingTypes.Text,
    description?: Record<string, string>
};

export enum CommonSettingNames {
    ProbabilityOfAppearing = "Probability Of Appearing",
}

export const probabilityOfAppearing: (value: number) => Record<CommonSettingNames.ProbabilityOfAppearing, Setting> = value => ({
    [CommonSettingNames.ProbabilityOfAppearing]: {
        value,
        type: SettingTypes.Percentage
    }
});
