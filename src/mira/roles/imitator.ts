import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraImitatorAbilities = {
    Imitate: {
        name: 'Imitate (Naśladuj)',
        icon: '/images/mira/abilities/ImitateSelect.png',
    },
};

export const MiraImitator: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Support,
    name: 'Imitator',
    id: 'mira_imitator',
    color: '#B3D94D',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Imitator.png',
    description: 'Imitator wybiera na spotkaniu martwego gracza i od następnej rundy ma jego rolę; bez wybranego celu pozostaje Imitatorem. Nie może naśladować Mayora, Politiciana, Monarcha ani Time Lorda, a jako Jailor nie wykonuje egzekucji, jako Prosecutor nie oskarża, a jako Vigilante nie ma bezpiecznych strzałów. W zależności od ustawień może też naśladować podstawowego Crewmate’a oraz crewmate’owe odpowiedniki ról Neutralnych i Impostorów.',
    settings: {
        ...probabilityOfAppearing(0),
        'Imitate Neutral Counterparts': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Imitate Impostor Counterparts': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Imitate Basic Crewmate': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Imitator Must Be Guessed As': {
            value: 2,
            type: SettingTypes.Number,
            description: {
                0: 'Imitator',
                1: 'Imitated Role',
                2: 'Imitator or Imitated Role',
            },
        },
    },
    abilities: [MiraImitatorAbilities.Imitate],
};
