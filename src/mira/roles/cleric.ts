import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraClericAbilities = {
    Cleanse: {
        name: 'Cleanse (Oczyść)',
        icon: '/images/mira/abilities/CleanseButton.png',
    },
    Barrier: {
        name: 'Barrier (Nałóż Barierę)',
        icon: '/images/mira/abilities/BarrierButton.png',
    },
};

export const MiraCleric: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Protective,
    name: 'Cleric',
    id: 'mira_cleric',
    color: '#00FFB2',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Cleric.png',
    description: 'Cleric może nałożyć na gracza Barrier, która na pewien czas blokuje interakcje z nim, albo użyć Cleanse, aby zdjąć z gracza negatywne efekty (m.in. Douse, Hack, Infect, Blackmail, Blind, Flash, Hypnosis) i dowiedzieć się, jakie to były efekty. W zależności od ustawień Cleric dostaje alert, gdy ktoś spróbuje zaatakować osłoniętego gracza.',
    settings: {
        ...probabilityOfAppearing(0),
        'Barrier Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Barrier Duration': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Cleanse Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Protected Player Sees Barrier': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Cleric Gets Attack Notification': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraClericAbilities.Cleanse, MiraClericAbilities.Barrier],
};
