import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraChefAbilities = {
    Cook: {
        name: 'Cook (Gotuj)',
        icon: '/images/mira/abilities/CookButton.png',
    },
    Serve: {
        name: 'Serve (Podaj)',
        icon: '/images/mira/abilities/ChefServe.gif',
    },
};

export const MiraChef: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Outlier,
    name: 'Chef',
    id: 'mira_chef',
    color: '#DAA267',
    team: Teams.Neutral,
    icon: '/images/mira/roles/Chef.png',
    description: 'Chef gotuje martwe ciała (Cook, tyle użyć, ile wymaganych posiłków) i podaje je żywym graczom (Serve), każdemu tylko raz. Posiłek z ciała gracza z modyfikatorem Mini, Giant lub Flash zmienia prędkość zjadającego na czas z ustawień (domyślnie 60 s). Po podaniu wymaganej liczby posiłków (domyślnie 3) Chef wygrywa razem z dowolną drużyną, która wygra grę. Dopóki żyje, ma w zapasie posiłki i są jeszcze niepodani gracze, gra się nie kończy.',
    settings: {
        ...probabilityOfAppearing(0),
        'Cook Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Serve Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Reset Cook & Serve Cooldowns Together': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Amount Of Servings Needed': {
            value: 3,
            type: SettingTypes.Number,
        },
        'Duration of Side Effects': {
            value: 60,
            type: SettingTypes.Time,
        },
        'Show Arrows Pointing To Dead Bodies': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Dead Body Arrow Delay': {
            value: 0.5,
            type: SettingTypes.Time,
        },
        'Dead Body Arrow Duration': {
            value: 10,
            type: SettingTypes.Time,
        },
        'Hide Role On Win Notification': {
            value: false,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraChefAbilities.Cook, MiraChefAbilities.Serve],
};

