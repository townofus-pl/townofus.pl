import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraScout: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.CrewmateModifier,
    name: 'Scout',
    id: 'mira_scout',
    color: '#466057',
    team: Teams.Crewmate,
    icon: '/images/mira/modifiers/Scout.png',
    description: 'Przy włączonym świetle twój zasięg widzenia jest dwa razy większy niż u zwykłego Crewmate, ale przy zgaszonym świetle jest o połowę mniejszy. Assassin może go zgadnąć (host może to zmienić w ustawieniach), Vigilante nie.',
    settings: {
        ...probabilityOfAppearing(0),
    },
    abilities: [MiraCommonAbilities.None],
};

