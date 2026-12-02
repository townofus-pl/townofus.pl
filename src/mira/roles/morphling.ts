import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import { MiraCommonAbilities } from '../abilities';

export const MiraMorphlingAbilities = {
    Sample: {
        name: 'Sample (Pobierz próbkę)',
        icon: '/images/mira/abilities/SampleButton.png',
    },
    Morph: {
        name: 'Morph (Morfuj)',
        icon: '/images/mira/abilities/MorphButton.png',
    },
};

export const MiraMorphling: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Concealing,
    name: 'Morphling',
    id: 'mira_morphling',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Morphling.png',
    description: 'Morphling może pobrać próbkę (Sample) pobliskiego gracza, a potem zamienić się w niego (Morph) na czas z ustawień, z możliwością przerwania przemiany wcześniej. Próbka znika po spotkaniu, więc trzeba pobrać ją od nowa. W zależności od ustawień liczba próbek (na grę) i przemian (na rundę) może być ograniczona, a wentylacje są dostępne zawsze, nigdy albo tylko poza przemianą.',
    settings: {
        ...probabilityOfAppearing(0),
        'Samples Per Game': {
            value: 0,
            type: SettingTypes.Number,
            description: {
                0: '∞',
            }
        },
        'Morph Uses Per Round': {
            value: 0,
            type: SettingTypes.Number,
        },
        'Morph Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Morph Duration': {
            value: 10,
            type: SettingTypes.Time,
        },
        'Morphling Can Vent': {
            value: 2,
            type: SettingTypes.Number,
            description: {
                0: 'Never',
                1: 'Unless Morphed',
                2: 'Always',
            },
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraMorphlingAbilities.Sample, MiraMorphlingAbilities.Morph],
};
