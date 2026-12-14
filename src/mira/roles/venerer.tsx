import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import { MiraCommonAbilities } from '../abilities';

export const MiraVenererAbilities = {
    Camouflage: {
        name: 'Camouflage',
        icon: '/images/mira/abilities/CamouflageButton.png',
    },
    Sprint: {
        name: 'Sprint',
        icon: '/images/mira/abilities/CamoSprintButton.png',
    },
    Freeze: {
        name: 'Freeze',
        icon: '/images/mira/abilities/CamoSprintFreezeButton.png',
    },
};

export const MiraVenerer: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Concealing,
    name: 'Venerer',
    id: 'mira_venerer',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Venerer.png',
    "description": (<>
            <p>Venerer odblokowuje kolejne efekty jednym zabójstwem na etap. Po pierwszym zabójstwie przycisk aktywuje kamuflaż, po drugim kamuflaż i sprint, a od trzeciego dodatkowo spowalnia pobliskich graczy. Im bliżej Venerera, tym silniejsze spowolnienie. Wszystkie odblokowane efekty działają jednocześnie przez ten sam czas.</p>
        </>),    settings: {
        ...probabilityOfAppearing(0),
        'Ability Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Ability Duration': {
            value: 10,
            type: SettingTypes.Time,
        },
        'Sprint Speed': {
            value: 1.25,
            type: SettingTypes.Multiplier,
        },
        'Minimum Freeze Speed': {
            value: 0.25,
            type: SettingTypes.Multiplier,
        },
        'Freeze Radius': {
            value: 1,
            type: SettingTypes.Multiplier,
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraVenererAbilities.Camouflage, MiraVenererAbilities.Sprint, MiraVenererAbilities.Freeze],
};
