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
            <p>
            Venerer zyskuje kolejne umiejętności za zabójstwa popełnione poza spotkaniem, a każda następna zawiera poprzednie. Wszystkie działają z jednego przycisku, mają ten sam cooldown i czas trwania i można je przerwać wcześniej.
            </p>
            <ul>
            <li>Po pierwszym zabójstwie Venerer może się zakamuflować: wygląda wtedy jak szara postać.</li>
            <li>Po drugim zabójstwie kamuflaż dodatkowo przyspiesza Venerera (mnożnik z ustawień).</li>
            <li>Po trzecim zabójstwie do kamuflażu i przyspieszenia dochodzi spowolnienie graczy wokół Venerera, tym silniejsze, im są bliżej.</li>
            </ul>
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
