import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraSoulCollectorAbilities = {
    Reap: {
        name: 'Reap (Zbierz żniwo)',
        icon: '/images/mira/abilities/ReapButton.png',
    },
    Collect: {
        name: 'Collect (Zabierz duszę)',
        icon: '/images/mira/abilities/CollectButton.png',
    },
};

export const MiraSoulCollector: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Evil,
    name: 'Soul Collector',
    id: 'mira_soul_collector',
    color: '#99FFCC',
    team: Teams.Neutral,
    icon: '/images/mira/roles/SoulCollector.png',
    description: 'Soul Collector oznacza graczy w pobliżu umiejętnością Reap. Gdy oznaczony gracz zginie, Soul Collector może zabrać duszę z jego ciała. Zależnie od ustawień odpowiednia liczba żywych oznaczonych graczy daje dodatkową duszę. Po zebraniu wymaganej liczby dusz zmienia się w Death.',
    settings: {
        ...probabilityOfAppearing(0),
        'Reap Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Reap Uses per Round': {
            value: 5,
            type: SettingTypes.Number,
            description: {
                0: '∞',
            },
        },
        'Reap Radius': {
            value: 0.3,
            type: SettingTypes.Number,
        },
        'Living Reaps to Gain Passive Soul': {
            value: 3,
            type: SettingTypes.Number,
        },
        'Souls Needed to Win': {
            value: 6,
            type: SettingTypes.Number,
        },
        'Collect Cooldown': {
            value: 5,
            type: SettingTypes.Time,
        },
        'Collect Uses per Round': {
            value: 5,
            type: SettingTypes.Number,
            description: {
                0: '∞',
            },
        },
        'After Win': {
            value: 'EndsGame',
            type: SettingTypes.Text,
            description: {
                EndsGame: 'Ends Game',
                Condemns: 'Condemns Player',
                Nothing: 'Nothing',
            },
        },
        'Hide Role On Win Notification': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Can Vent': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Has Impostor Vision': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraSoulCollectorAbilities.Reap, MiraSoulCollectorAbilities.Collect],
};
