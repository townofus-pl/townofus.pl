import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraAmbusherAbilities = {
    Pursue: {
        name: 'Pursue (Ścigaj)',
        icon: '/images/mira/abilities/PursueButton.png',
    },
    Ambush: {
        name: 'Ambush (Zasadzka)',
        icon: '/images/mira/abilities/AmbushButton.png',
    },
};

export const MiraAmbusher: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Ambusher',
    id: 'mira_ambusher',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Ambusher.png',
    description: 'Ambusher może ścigać wybranego gracza (Pursue) i dostaje strzałkę do jego pozycji. Zasadzka (Ambush) zabija najbliższego gracza stojącego obok ściganego celu (nie Impostora i nie sam cel), z dowolnego miejsca na mapie, a ciało ofiary trafia tam, gdzie stał Ambusher. Ściganie kończy się po spotkaniu lub śmierci celu, a w zależności od ustawień także po zasadzce; liczba zasadzek może być ograniczona.',
    settings: {
        ...probabilityOfAppearing(0),
        'Ambush Uses Per Game': {
            value: 0,
            type: SettingTypes.Number,
            description: {
                0: '∞',
            },
        },
        'Ambush Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Pursue Arrow Update Interval': {
            value: 2.5,
            type: SettingTypes.Time,
        },
        'Stop Pursuing Player On Ambush': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Ambusher Can Vent': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraAmbusherAbilities.Pursue, MiraAmbusherAbilities.Ambush],
};
