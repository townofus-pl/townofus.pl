import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraTimeLordAbilities = {
    Rewind: {
        name: 'Rewind (Cofnij czas)',
        icon: '/images/mira/abilities/RewindButton.png',
    },
};

export const MiraTimeLord: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Power,
    name: 'Time Lord',
    id: 'mira_time_lord',
    color: '#8789D3',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/TimeLord.png',
    description: 'Time Lord może cofnąć czas zdolnością Rewind: wszyscy gracze są na chwilę cofani wzdłuż swojej niedawnej trasy. W zależności od ustawień cofają się też wykonane zadania, a ofiary zabójstw z tego okna wracają do życia do następnej rundy albo na stałe. Liczba użyć jest ograniczona, a kolejne można zdobyć za zadania.',
    settings: {
        ...probabilityOfAppearing(0),
        'Rewind Cooldown': {
            value: 30,
            type: SettingTypes.Time,
        },
        'Rewind Duration': {
            value: 2.5,
            type: SettingTypes.Time,
        },
        'Rewind History': {
            value: 7.5,
            type: SettingTypes.Time,
        },
        'Initial Uses': {
            value: 3,
            type: SettingTypes.Number,
        },
        'Tasks Required for Additional Rewind Use': {
            value: 3,
            type: SettingTypes.Number,
            description: {
                0: 'Off',
            }
        },
        'Can Use Vitals': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Revive on Rewind': {
            value: 1,
            type: SettingTypes.Number,
            description: {
                0: 'Disabled',
                1: 'Until Next Round',
                2: 'Fully',
            }
        },
        'Undo Tasks On Rewind': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Unclean Bodies On Rewind': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Notify Time Lord on Revive': {
            value: false,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraTimeLordAbilities.Rewind],
};
