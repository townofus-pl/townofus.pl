import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import { MiraCommonAbilities } from '../abilities';

export const MiraEclipsalAbilities = {
    Blind: {
        name: 'Blind (Oślep)',
        icon: '/images/mira/abilities/BlindButton.png',
    },
};

export const MiraEclipsal: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Concealing,
    name: 'Eclipsal',
    id: 'mira_eclipsal',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Eclipsal.png',
    description: 'Eclipsal może oślepić pobliskich graczy spoza Impostorów: tracą oni widzenie na czas z ustawień, po czym wzrok wraca stopniowo. Oślepieni nadal mogą korzystać z mapy i zdolności oraz zgłaszać ciała. Zasięg, czas trwania i cooldown zależą od ustawień.',
    settings: {
        ...probabilityOfAppearing(0),
        'Blind Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Blind Duration': {
            value: 15,
            type: SettingTypes.Time,
        },
        'Blind Radius': {
            value: 1,
            type: SettingTypes.Multiplier,
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraEclipsalAbilities.Blind],
};
