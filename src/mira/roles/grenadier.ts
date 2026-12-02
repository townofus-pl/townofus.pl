import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import { MiraCommonAbilities } from '../abilities';

export const MiraGrenadierAbilities = {
    Flash: {
        name: 'Flash (Błysk)',
        icon: '/images/mira/abilities/FlashButton.png',
    },
};

export const MiraGrenadier: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Concealing,
    name: 'Grenadier',
    id: 'mira_grenadier',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Grenadier.png',
    description: 'Grenadier rzuca granat, który w promieniu z ustawień zalewa ekran szarością. Gracze spoza Impostorów w zasięgu nie mogą używać konsol, otwierać mapy ani zgłaszać ciał, a Impostorzy w zasięgu, razem z Grenadierem, widzą tylko przyciemnienie. W zależności od ustawień liczba granatów jest ograniczona, można ich używać podczas sabotażu, a Grenadier może korzystać z wentylacji.',
    settings: {
        ...probabilityOfAppearing(0),
        'Flash Uses Per Game': {
            value: 0,
            type: SettingTypes.Number,
            description: {
                0: '∞',
            },
        },
        'Flash Grenade Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Flash Grenade Duration': {
            value: 10,
            type: SettingTypes.Time,
        },
        'Flash Radius': {
            value: 1,
            type: SettingTypes.Multiplier,
        },
        'Allow Flashing During Sabotage': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Grenadier Can Vent': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraGrenadierAbilities.Flash],
};
