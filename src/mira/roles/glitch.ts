import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraGlitchAbilities = {
    Mimic: {
        name: 'Mimic (Naśladuj)',
        icon: '/images/mira/abilities/MimicButton.png',
    },
    Hack: {
        name: 'Hack (Hackuj)',
        icon: '/images/mira/abilities/HackButton.png',
    },
    Vent: {
        name: 'Vent (Wejdź do wentylacji)',
        icon: '/images/mira/abilities/GlitchVentButton.png',
    },
    Kill: {
        name: 'Kill (Zabij)',
        icon: '/images/mira/abilities/GlitchKillButton.png',
    },
};

export const MiraGlitch: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Glitch',
    id: 'mira_glitch',
    color: '#00FF00',
    team: Teams.Neutral,
    icon: '/images/mira/roles/Glitch.png',
    description: 'Glitch wygrywa jako jedyny żywy zabójca, gdy zostaje w 1v1 z innym graczem (Neutral Benign się nie liczą). Oprócz zabijania może na chwilę naśladować wygląd innego gracza (Mimic) oraz hackować (Hack): zhakowany gracz od pierwszej próby użycia zdolności nie może przez pewien czas używać żadnych przycisków akcji ani zgłaszać ciał. W zależności od ustawień Glitch może używać wentylacji zawsze, nigdy albo tylko bez Mimica.',
    settings: {
        ...probabilityOfAppearing(0),
        'Kill Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Mimic Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Mimic Duration': {
            value: 10,
            type: SettingTypes.Time,
        },
        'Move While Using Mimic Menu (KB ONLY)': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Hack Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Hack Duration': {
            value: 10,
            type: SettingTypes.Time,
        },
        'Glitch Can Vent': {
            value: 2,
            type: SettingTypes.Number,
            description: {
                0: 'Never',
                1: 'Unless Mimicking',
                2: 'Always',
            },
        },
    },
    abilities: [MiraGlitchAbilities.Kill, MiraGlitchAbilities.Vent, MiraGlitchAbilities.Mimic, MiraGlitchAbilities.Hack],
};

