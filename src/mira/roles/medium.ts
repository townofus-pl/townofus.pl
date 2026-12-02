import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraMediumAbilities = {
    Mediate: {
        name: 'Mediate (Medytuj)',
        icon: '/images/mira/abilities/MediateButton.png',
    },
};

export const MiraMedium: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Investigative,
    name: 'Medium',
    id: 'mira_medium',
    color: '#A680FF',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Medium.png',
    description: 'Medium może na chwilę opuścić ciało zdolnością Mediate: jako duch lata po mapie i widzi duchy martwych graczy, których ciała zostały na mapie (w zależności od ustawień najstarszego, najnowszego, losowego albo wszystkich). Duch Medium staje się po pewnym czasie widoczny dla żywych, a gdy minie czas medytacji, Medium wraca do ciała; można też przerwać medytację wcześniej.',
    settings: {
        ...probabilityOfAppearing(0),
        'Mediate Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Mediate Duration': {
            value: 15,
            type: SettingTypes.Time,
        },
        'Spirit Speed When Mediating': {
            value: 3.5,
            type: SettingTypes.Multiplier,
        },
        'Time Before Spirit is Visible to Others': {
            value: 2.5,
            type: SettingTypes.Time,
        },
        'Medium Can Identify': {
            value: 3,
            type: SettingTypes.Number,
            description: {
                0: 'Living',
                1: 'Ghosts',
                2: 'Living + Ghosts',
                3: 'Nobody',
            },
        },
        'Arrow Visibility': {
            value: 0,
            type: SettingTypes.Number,
            description: {
                0: 'Medium',
                1: 'Mediated',
                2: 'Medium + Mediated',
                3: 'Disabled',
            },
        },
        'Who is Revealed': {
            value: 0,
            type: SettingTypes.Number,
            description: {
                0: 'Oldest Dead',
                1: 'Newest Dead',
                2: 'Random Dead',
                3: 'All Dead',
            },
        },
    },
    abilities: [MiraMediumAbilities.Mediate],
    tip: 'Medytację uruchamiaj wtedy, gdy drużyna ma już kontrolę nad sytuacją, bo ciało Medium pozostaje bezbronne i łatwo je wtedy wyeliminować.',
};
