import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraMercenaryAbilities = {
    Guard: {
        name: 'Guard (Pilnuj)',
        icon: '/images/mira/abilities/GuardButton.png',
    },
    Bribe: {
        name: 'Bribe (Przekup)',
        icon: '/images/mira/abilities/BribeButton.png',
    },
};

export const MiraMercenary: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Benign,
    name: 'Mercenary',
    id: 'mira_mercenary',
    color: '#8C6699',
    team: Teams.Neutral,
    icon: '/images/mira/roles/Mercenary.png',
    description: 'Mercenary wygrywa, gdy wygra gracz przekupiony przez niego zdolnością Bribe. Guard osłania wybranego gracza do pierwszej interakcji z nim (ochrona znika 2,5 s po niej): Mercenary dostaje wtedy złoto (w zależności od ustawień atak zwykłym przyciskiem zabijania jest też blokowany i daje więcej złota), a Bribe kosztuje ustaloną liczbę złota (domyślnie 2). Przekupiony gracz dowiaduje się o tym na następnym spotkaniu, a w zależności od ustawień przekupienie niektórych neutralnych ról nie daje wspólnej wygranej.',
    settings: {
        ...probabilityOfAppearing(0),
        'Guard Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Max Number Of Guards': {
            value: 6,
            type: SettingTypes.Number,
        },
        'Bribe Cost': {
            value: 2,
            type: SettingTypes.Number,
        },
        'Guarding Stops Attacks': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Gold Given From An Attack': {
            value: 2,
            type: SettingTypes.Number,
        },
    },
    abilities: [MiraMercenaryAbilities.Guard, MiraMercenaryAbilities.Bribe],
};
