import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraTaskmaster: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.CrewmateModifier,
    name: 'Taskmaster',
    id: 'mira_taskmaster',
    color: '#93D2EF',
    team: Teams.Crewmate,
    icon: '/images/mira/modifiers/Taskmaster.png',
    description: 'Po każdym spotkaniu automatycznie kończysz jedno losowe zadanie. Można go zgadnąć.',
    settings: {
        ...probabilityOfAppearing(0),
    },
    abilities: [MiraCommonAbilities.None],
};
