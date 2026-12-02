import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraCelebrity: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.CrewmateModifier,
    name: 'Celebrity',
    id: 'mira_celebrity',
    color: '#ff9999',
    team: Teams.Crewmate,
    icon: '/images/mira/modifiers/Celebrity.png',
    description: 'Gdy zostaniesz zabity poza spotkaniem, na najbliższym spotkaniu pojawia się komunikat i wiadomość w czacie ze szczegółami twojej śmierci: miejscem, czasem i rolą zabójcy. Assassin może go zgadnąć (host może to zmienić w ustawieniach), Vigilante nie.',
    settings: {
        ...probabilityOfAppearing(0),
    },
    abilities: [MiraCommonAbilities.None],
};

