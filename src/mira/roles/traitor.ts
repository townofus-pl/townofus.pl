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
    description: 'Jeśli po spotkaniu nie ma już żywych Impostorów, jeden wybrany wcześniej w tajemnicy Crewmate staje się Traitorem i gra dla Impostorów, o ile spełnione są warunki z ustawień (m.in. minimalna liczba żywych graczy, brak żywych Neutral Killing). Rolą Traitora nie może zostać m.in. Mayor, Jailor, Politician, Swapper ani Snitch. Traitor może zmienić rolę (Change Role) na jedną z trzech zaproponowanych ról Impostora lub wylosowaną i w zależności od ustawień dostaje zdolność Assassina. Traitora można zgadnąć tylko wtedy, gdy rola Traitor lub modyfikator Crewpostor jest włączona w ustawieniach.',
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
