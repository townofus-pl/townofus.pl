import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraAltruistAbilities = {
    Revive: {
        name: 'Revive (Wskrześ)',
        icon: '/images/mira/abilities/ReviveButton.png',
    },
};

export const MiraAltruist: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Protective,
    name: 'Altruist',
    id: 'mira_altruist',
    color: '#660000',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Altruist.png',
    description: 'Altruist wskrzesza martwych graczy stojących przy ciałach; samo wskrzeszanie trwa kilka sekund, a liczba użyć jest ograniczona. W zależności od ustawień wskrzesza jedno najbliższe ciało i ginie, grupę ciał i ginie albo grupę ciał i przeżywa, a zabójcy mogą dostać ostrzeżenie na początku i na końcu wskrzeszania.',
    settings: {
        ...probabilityOfAppearing(0),
        'Revive Type': {
            value: 1,
            type: SettingTypes.Number,
            description: {
                0: 'Sacrifice',
                1: 'Group Sacrifice',
                2: 'Group Revive',
            },
        },
        'Revive Range': {
            value: 0.25,
            type: SettingTypes.Multiplier,
        },
        'Revive Duration': {
            value: 5,
            type: SettingTypes.Time,
        },
        'Revive Uses': {
            value: 2,
            type: SettingTypes.Number,
        },
        'Kill Altruist When Starting Revive': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Freeze Altruist During Revive': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Hide Bodies at Beginning of Revive': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Killers Alerted Before Revive': {
            value: 0,
            type: SettingTypes.Number,
            description: {
                0: 'Nobody',
                1: 'Neutrals',
                2: 'Impostors',
                3: 'Neutrals and Impostors',
            },
        },
        'Killers Alerted After Revive': {
            value: 3,
            type: SettingTypes.Number,
            description: {
                0: 'Nobody',
                1: 'Neutrals',
                2: 'Impostors',
                3: 'Neutrals and Impostors',
            },
        },
    },
    abilities: [MiraAltruistAbilities.Revive],
    tip: 'Najbezpieczniej wskrzeszać, gdy masz już pewność co do otoczenia: najpierw ustaw miejsce, potem użyj dłuższych tasków i unikaj odkrytych korytarzy.',
};
