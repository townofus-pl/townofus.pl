import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraMultitasker: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.CrewmateModifier,
    name: 'Multitasker',
    id: 'mira_multitasker',
    color: '#ff804d',
    team: Teams.Crewmate,
    icon: '/images/mira/modifiers/Multitasker.png',
    description: 'Okna zadań i większości minigier są półprzezroczyste, dzięki czemu widzisz, co dzieje się za nimi. Assassin może go zgadnąć (host może to zmienić w ustawieniach), Vigilante nie.',
    settings: {
        ...probabilityOfAppearing(0),
    },
    abilities: [MiraCommonAbilities.None],
};

