import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import { MiraCommonAbilities } from '../abilities';

export const MiraParasiteAbilities = {
    Overtake: {
        name: 'Overtake (Przejmij)',
        icon: '/images/mira/abilities/OvertakeButton.png',
    },
};

export const MiraParasite: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Parasite',
    id: 'mira_parasite',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Parasite.png',
    description: 'Parasite przejmuje ruchy pobliskiego gracza spoza drużyny Impostorów. Może zabić go wcześniej, a jeśli kontrola potrwa do końca, ofiara zginie. Spotkanie lub śmierć Parasite’a mogą ją uratować, zależnie od ustawień. Przy niezależnym sterowaniu WASD porusza Parasite’em, a strzałki ofiarą. Po wyłączeniu tej opcji Parasite stoi w miejscu i steruje ofiarą przez WASD.',
    settings: {
        ...probabilityOfAppearing(0),
        'Overtake Cooldown': {
            value: 37.5,
            type: SettingTypes.Time,
        },
        'Kill Cooldown': {
            value: 3,
            type: SettingTypes.Time,
        },
        'Control Duration': {
            value: 30,
            type: SettingTypes.Time,
        },
        'Save Victim If Parasite Dies': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Save Victim If Meeting Called': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Parasite Can Vent': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Parasite Can Move Independently': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Overtaken Looks Like Parasite': {
            value: false,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraCommonAbilities.Vent, MiraParasiteAbilities.Overtake],
};
