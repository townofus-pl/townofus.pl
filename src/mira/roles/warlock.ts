import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraWarlock: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Warlock',
    id: 'mira_warlock',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Warlock.png',
    description: 'Po odnowieniu zabójstwa Warlock zaczyna ładować atak. W wentylacji ładowanie się zatrzymuje. Zabójstwo przed osiągnięciem 100% zeruje ładunek i uruchamia zwykły czas odnowienia. Dopiero zabójstwo przy pełnym naładowaniu rozpoczyna krótką serię, w której Warlock może zabijać bez czekania. Kolejne zabójstwa w serii mogą wydłużyć następne ładowanie.',
    settings: {
        ...probabilityOfAppearing(0),
            'Time It Takes To Fully Charge': {
                value: 25,
                type: SettingTypes.Time,
            },
            'Time Multiplier Added Per Kill For Next Charge': {
                value: 0.05,
                type: SettingTypes.Multiplier,
            },
            'Time It Takes To Use Full Charge': {
                value: 1,
                type: SettingTypes.Time,
            },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent],
};
