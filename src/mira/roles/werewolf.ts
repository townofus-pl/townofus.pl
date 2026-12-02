import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraWerewolfAbilities = {
    Rampage: {
        name: 'Rampage (Szał)',
        icon: '/images/mira/abilities/RampageButton.png',
    },
    Kill: {
        name: 'Kill (Zabij)',
        icon: '/images/mira/abilities/WolfKillButton.png',
    },
    Vent: {
        name: 'Vent (Wejdź do wentylacji)',
        icon: '/images/mira/abilities/WolfVentButton.png',
    },
};

export const MiraWerewolf: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Werewolf',
    id: 'mira_werewolf',
    color: '#A86629',
    team: Teams.Neutral,
    icon: '/images/mira/roles/Werewolf.png',
    description: 'Werewolf wygrywa jako jedyny żywy zabójca, gdy zostaje w 1v1 z innym graczem (Neutral Benign się nie liczą). Normalnie nie zabija: zdolnością Rampage wpada na krótki czas w szał, w którym ma widzenie Impostora i może zabijać z bardzo krótkim cooldownem. W zależności od ustawień może używać wentylacji.',
    settings: {
        ...probabilityOfAppearing(0),
        'Rampage Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Rampage Duration': {
            value: 10,
            type: SettingTypes.Time,
        },
        'Rampage Kill Cooldown': {
            value: 1.5,
            type: SettingTypes.Time,
        },
        'Werewolf Can Vent When Rampaged': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraWerewolfAbilities.Kill, MiraWerewolfAbilities.Vent, MiraWerewolfAbilities.Rampage],
};

