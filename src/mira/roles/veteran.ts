import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraVeteranAbilities = {
    Alert: {
        name: 'Alert (Alarm)',
        icon: '/images/mira/abilities/AlertButton.png',
    },
};

export const MiraVeteran: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Veteran',
    id: 'mira_veteran',
    color: '#998040',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Veteran.png',
    description: 'Veteran może wejść w tryb Alert na kilka sekund i zabija każdego, kto spróbuje wejść z nim w interakcję (poza atakami pośrednimi i nietykalnymi). Liczba alertów jest ograniczona, a kolejne dostaje za zadania w zależności od ustawień; w zależności od ustawień może też zginąć na alercie i dowiedzieć się o ataku w trakcie spotkania.',
    settings: {
        ...probabilityOfAppearing(0),
        'Alert Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Alert Duration': {
            value: 10,
            type: SettingTypes.Time,
        },
        'Max Number of Alerts': {
            value: 5,
            type: SettingTypes.Number,
        },
        'Can Be Killed On Alert': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Knows When Attacked In Meeting': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Get More Uses From Completing Tasks': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraVeteranAbilities.Alert],
};
