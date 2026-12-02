import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraDiseased: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.CrewmateModifier,
    name: 'Diseased',
    id: 'mira_diseased',
    color: '#808080',
    team: Teams.Crewmate,
    icon: '/images/mira/modifiers/Diseased.png',
    description: 'Gdy zostaniesz zabity poza spotkaniem, kill cooldown zabójcy (i cooldowny niektórych jego zdolności) jest mnożony przez wartość ustawioną przez hosta. Assassin może go zgadnąć (host może to zmienić w ustawieniach), Vigilante nie.',
    settings: {
        ...probabilityOfAppearing(0),
        'Cooldown Multiplier': {
            value: 3,
            type: SettingTypes.Multiplier,
        },
    },
    abilities: [MiraCommonAbilities.None],
};

