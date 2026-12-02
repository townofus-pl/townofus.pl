import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import {MiraCommonAbilities} from '@/mira/abilities';

export const MiraInvestigator: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Investigative,
    name: 'Investigator',
    id: 'mira_investigator',
    color: '#00B3B3',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Investigator.png',
    description: 'Investigator widzi ślady stóp innych graczy, więc może śledzić ich ruchy i sprawdzać alibi. Ślady znikają po kilku sekundach, w zależności od ustawień są anonimowe (szare) lub pojawiają się też przy wentach, a ślady Swoopera są niewidoczne.',
    settings: {
        ...probabilityOfAppearing(0),
        'Footprints Added Based On': {
            value: 0,
            type: SettingTypes.Number,
            description: {
                0: 'Distance',
                1: 'Time',
            },
        },
        'Footprint Interval (D)': {
            value: 0.5,
            type: SettingTypes.Number,
        },
        'Footprint Interval (T)': {
            value: 1,
            type: SettingTypes.Time,
        },
        'Footprint Size': {
            value: 4,
            type: SettingTypes.Multiplier,
        },
        'Footprint Duration': {
            value: 10,
            type: SettingTypes.Time,
        },
        'Anonymous Footprints': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Show Vent Footprints': {
            value: false,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraCommonAbilities.None],
    tip: 'Podążaj za śladami graczy, których podejrzewasz, ale trzymaj dystans, aby nie zdradzać swojej pozycji i łatwiej wychwycić venterów.',
};
