import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraArsonistAbilities = {
    Douse: {
        name: 'Douse (Polej)',
        icon: '/images/mira/abilities/DouseButton.png',
    },
    Ignite: {
        name: 'Ignite (Podpal)',
        icon: '/images/mira/abilities/IgniteButton.png',
    },
    Vent: {
        name: 'Vent (Wejdź do wentylacji)',
        icon: '/images/mira/abilities/ArsoVentButton.png',
    },
};

export const MiraArsonist: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Arsonist',
    id: 'mira_arsonist',
    color: '#FF4D00',
    team: Teams.Neutral,
    icon: '/images/mira/roles/Arsonist.png',
    "description": (<>
        <p>Arsonist wygrywa jako ostatni żywy zabójca. Polewa graczy benzyną, a następnie podpala polane osoby w zasięgu. W trybie Legacy wystarczy podejść do jednej polanej osoby i użyć podpalenia, żeby zapalić wszystkie polane osoby.</p>
        </>),    
        settings: {
        ...probabilityOfAppearing(0),
        'Douse Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Douses Possible at Once': {
            value: 5,
            type: SettingTypes.Number,
            description: {
                0: '∞',
            },
        },
        'Douse From Interactions': {    
            value: true,
            type: SettingTypes.Boolean,
        },
        'Legacy Mode (No Radius)': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Ignite Radius': {
            value: 0.25,
            type: SettingTypes.Number,
        },
        'Arsonist Can Vent': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Has Impostor Vision': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraArsonistAbilities.Vent, MiraArsonistAbilities.Douse, MiraArsonistAbilities.Ignite],
};

