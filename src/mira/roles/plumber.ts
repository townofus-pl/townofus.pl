import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraPlumberAbilities = {
    Barricade: {
        name: 'Barricade (Zatkaj)',
        icon: '/images/mira/abilities/BarricadeButton.png',
    },
    Flush: {
        name: 'Flush (Przepłucz)',
        icon: '/images/mira/abilities/FlushButton.png',
    },
};

export const MiraPlumber: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Support,
    name: 'Plumber',
    id: 'mira_plumber',
    color: '#CC6600',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Plumber.png',
    description: 'Plumber może zatkać wenty barykadami (Barricade) i przepłukać system wentów (Flush), wyrzucając z nich graczy i na chwilę blokując te wenty; po przepłukaniu przez sekundę widzi strzałki do wyrzuconych. Barykady działają od początku następnej rundy i trwają kilka rund albo bez końca, w zależności od ustawień; ich liczba jest ograniczona, a w zależności od ustawień dostaje kolejne za zadania.',
    settings: {
        ...probabilityOfAppearing(0),
        'Flush Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Flush Duration': {
            value: 3,
            type: SettingTypes.Time,
        },
        'Block Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Initial Number Of Barricades': {
            value: 3,
            type: SettingTypes.Number,
        },
        'Amount Of Rounds Barricades Last': {
            value: 2,
            type: SettingTypes.Number,
            description: {
                0: '∞',
            },
        },
        'Get More Barricades From Completing Tasks': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraPlumberAbilities.Barricade, MiraPlumberAbilities.Flush],
};
