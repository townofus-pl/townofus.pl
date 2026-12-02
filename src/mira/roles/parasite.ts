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
    description: 'Parasite nie ma zwykłego zabójstwa: może przejąć pobliskiego gracza (nie Impostora) na czas z ustawień (Overtake) i sterować nim, obserwując go w małym oknie PiP. Przejęty gracz nie może używać zdolności ani zgłaszać ciał, a Parasite w zależności od ustawień porusza się sam, osobnymi klawiszami, albo steruje tylko ofiarą. Ofiara ginie, gdy Parasite użyje Kill albo skończy się czas kontroli (przy czasie 0 kontrola trwa do Kill lub spotkania), a w zależności od ustawień przeżyje, jeśli Parasite zginie lub zostanie zwołane spotkanie.',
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
