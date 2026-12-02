import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraSheriffAbilities = {
    Shoot: {
        name: 'Shoot (Strzał)',
        icon: '/images/mira/abilities/SheriffShootButton.png',
    },
};

export const MiraSheriff: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Sheriff',
    id: 'mira_sheriff',
    color: '#FFFF00',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Sheriff.png',
    description: 'Sheriff może strzelać do podejrzanych graczy i zabija Impostorów oraz te role Neutralne, na które pozwalają ustawienia. Strzał w kogokolwiek innego to misfire: w zależności od ustawień ginie Sheriff, cel, obaj albo nikt, a po misfire Sheriff nie może już strzelać. Domyślnie nie strzela w pierwszej rundzie.',
    settings: {
        ...probabilityOfAppearing(0),
        'Kill Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Can Self Report': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Allow Shooting in First Round': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Can Shot Neutral Benign Roles': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Can Shot Neutral Evil Roles': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Can Shoot Neutral Killer Roles': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Can Shoot Neutral Outlier Roles': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Misfire Kills': {
            value: 0,
            type: SettingTypes.Number,
            description: {
                0: 'Self',
                1: 'Target',
                2: 'Self & Target',
                3: 'Nobody',
            },
        },
    },
    abilities: [MiraSheriffAbilities.Shoot],
};
