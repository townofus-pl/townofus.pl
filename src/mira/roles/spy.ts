import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraSpyAbilities = {
    Admin: {
        name: 'Admin',
        icon: '/images/mira/abilities/AdminButton.png',
    },
};

export const MiraSpy: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Investigative,
    name: 'Spy',
    id: 'mira_spy',
    color: '#CCA3CC',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Spy.png',
    description: 'Spy widzi na tablicy Admin dokładne kolory graczy w każdym pokoju, a nie tylko ich liczbę. W zależności od ustawień ma też przenośny Admin z baterią ładowaną co rundę i za wykonane zadania, a ciała na Admin widzą tylko wybrane osoby.',
    settings: {
        ...probabilityOfAppearing(0),
        'Who Sees Bodies On Admin': {
            value: 0,
            type: SettingTypes.Number,
            description: {
                0: 'Nobody',
                1: 'Spy',
                2: 'Everyone But Spy',
                3: 'Everyone',
            },
        },
        'Allow Portable Admin Table For': {
            value: 2,
            type: SettingTypes.Number,
            description: {
                0: 'Role',
                1: 'Modifier',
                2: 'Role + Modifier',
                3: 'Disabled',
            },
        },
        'Move While Using Portable Admin': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Starting Charge': {
            value: 20,
            type: SettingTypes.Time,
        },
        'Battery Charged Each Round': {
            value: 15,
            type: SettingTypes.Time,
        },
        'Battery Charged Per Task': {
            value: 10,
            type: SettingTypes.Time,
        },
        'Portable Admin Display Cooldown': {
            value: 15,
            type: SettingTypes.Time,
        },
        'Portable Admin Display Duration': {
            value: 15,
            type: SettingTypes.Time,
        },
    },
    abilities: [MiraSpyAbilities.Admin],
    tip: 'Skupiaj się na monitorowaniu konkretnych grup graczy; przenośny Admin ładuj zadaniami i używaj go w kluczowych momentach rundy.',
};
