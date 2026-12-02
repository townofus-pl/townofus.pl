import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraHunterAbilities = {
    Stalk: {
        name: 'Stalk (Śledź)',
        icon: '/images/mira/abilities/StalkButton.png',
    },
    Kill: {
        name: 'Kill (Zabij)',
        icon: '/images/mira/abilities/HunterKillButton.png',
    },
};

export const MiraHunter: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Hunter',
    id: 'mira_hunter',
    color: '#29AB87',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Hunter.png',
    description: 'Hunter może śledzić gracza zdolnością Stalk (śledzenie trwa ograniczony czas, liczba użyć jest ograniczona, a kolejne można dostać za zadania w zależności od ustawień). Jeśli śledzony użyje zdolności (w zależności od ustawień dowolnej albo tylko takiej, która wymaga interakcji), trafia na listę złapanych, a Hunter może zabijać tylko złapanych graczy. W zależności od ustawień Hunter odchodzi w niesławie po spotkaniu, jeśli zabije Crewmate’a złapanego w tej samej rundzie, a po wyrzuceniu zabija ostatniego gracza, który na niego zagłosował.',
    settings: {
        ...probabilityOfAppearing(0),
        'Hunter Kill Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Hunter Stalk Cooldown': {
            value: 20,
            type: SettingTypes.Time,
        },
        'Hunter Stalk Duration': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Initial Stalks Uses': {
            value: 5,
            type: SettingTypes.Number,
        },
        'Tasks Required For Additional Stalk Use': {
            value: 1,
            type: SettingTypes.Number,
            description: {
                0: 'Off',
                //TODO: -1 = ∞
            },
        },
        'Stalks Triggered By': {
            value: 0,
            type: SettingTypes.Number,
            description: {
                0: 'All Abilities',
                1: 'Interactions',
            },
        },
        'Hunter Sees Interaction Type': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Hunter Kills Last Voter if Voted Out': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Hunter Can Report Who They\'ve Killed': {
            value: false,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraHunterAbilities.Kill, MiraHunterAbilities.Stalk],
};
