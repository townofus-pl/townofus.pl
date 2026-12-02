import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import {MiraCommonAbilities} from '@/mira/abilities';

export const MiraMystic: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Investigative,
    name: 'Mystic',
    id: 'mira_mystic',
    color: '#4D99E6',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Mystic.png',
    description: 'Mystic dostaje niebieski błysk, gdy ktoś zostanie zabity poza spotkaniem, oraz na chwilę strzałkę wskazującą miejsce śmierci. W zależności od ustawień widzi też wyskakujące powiadomienie o śmierci.',
    settings: {
        ...probabilityOfAppearing(0),
        'Dead Body Arrow Duration': {
            value: 0.1,
            type: SettingTypes.Time,
        },
        'Show Death Pop-Up': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraCommonAbilities.None],
    tip: 'Grając Mysticiem, zachowaj spokój i czekaj na zgony, a potem szybko wykorzystuj informacje o kierunku śmierci.',
};
