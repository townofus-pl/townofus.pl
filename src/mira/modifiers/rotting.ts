import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraRotting: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.CrewmateModifier,
    name: 'Rotting',
    id: 'mira_rotting',
    color: '#A97F68',
    team: Teams.Crewmate,
    icon: '/images/mira/modifiers/Rotting.png',
    description: 'Po czasie ustawionym przez hosta (domyślnie 5 s) od twojej śmierci poza spotkaniem ciało rozpuszcza się i znika, więc nie da się go już zgłosić. Assassin może go zgadnąć (host może to zmienić w ustawieniach), Vigilante nie.',
    settings: {
        ...probabilityOfAppearing(0),
        'Rot Delay': {
            value: 5,
            type: SettingTypes.Time,
        },
    },
    abilities: [MiraCommonAbilities.None],
};

