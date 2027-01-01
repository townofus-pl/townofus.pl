import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import { MiraCommonAbilities } from '../abilities';

export const MiraTraitorAbilities = {
    ChangeRole: {
        name: 'Change Role (Zmień rolę)',
        icon: '/images/mira/abilities/TraitorSelect.png',
    },
};

export const MiraTraitor: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Power,
    name: 'Traitor',
    id: 'mira_traitor',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Traitor.png',
    description: `Jeśli wszyscy Impostorzy zginą, po meetingu jeden Crewmate może stać się Traitorem, zależnie od ustawionych warunków. Traitor stara się wygrać grę dla poległych Impostorów i wyeliminować całą załogę. Tylko Crewmate może zostać Traitorem, z wyjątkiem Mayora.

Jeśli host zezwoli na zmianę roli, Traitor może wybrać z menu inną rolę Impostora. Ustawienia decydują, czy podczas zgadywania trzeba wskazać Traitora, nową rolę czy dowolną z nich.`,
    settings: {
        ...probabilityOfAppearing(0),
        'Minimum People Alive When Traitor Can Spawn': {
            value: 5,
            type: SettingTypes.Number,
        },
        'Traitor Won\'t Spawn If NK Is Alive': {
            value: false,   
            type: SettingTypes.Boolean,
        },
        'Traitor Can Change Role': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Disable Existing Impostor Roles': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Traitor Must Be Guessed As': {
            value: 2,
            type: SettingTypes.Number,
            description: {
                0: 'Traitor',
                1: 'New Role',
                2: 'Traitor or New Role',
            },
        },
        'Traitor Becomes Assassin': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraTraitorAbilities.ChangeRole],
};
