import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraButtonBarryAbilities = {
    Button: {
        name: 'Button',
        icon: '/images/mira/abilities/BarryButton.png',
    },
};

export const MiraButtonBarry: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.UniversalModifier,
    name: 'Button Barry',
    id: 'mira_button_barry',
    color: '#e600ff',
    team: Teams.All,
    icon: '/images/mira/modifiers/ButtonBarry.png',
    description: 'Możesz zwołać emergency meeting z dowolnego miejsca na mapie, o ile zostały ci jeszcze awaryjne spotkania. Liczba użyć jest ograniczona (ustawia host), a domyślnie nie możesz go użyć w pierwszej rundzie. Tego modyfikatora nie da się zgadnąć.',
    settings: {
        ...probabilityOfAppearing(0),
        'Button Cooldown': {
            value: 30,
            type: SettingTypes.Time,
        },
        'Max Uses': {
            value: 1,
            type: SettingTypes.Number,
        },
        'Ignore Sabotage': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'First Round Use': {
            value: false,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraButtonBarryAbilities.Button],
};

