import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraDisperser: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.ImpostorModifier,
    name: 'Disperser',
    id: 'mira_disperser',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/modifiers/Disperser.png',
    description: 'Impostor z jednorazowym przyciskiem Disperse, który przenosi wszystkich żywych graczy do losowych ventów. Gracze z Immovable zostają na miejscu. Nie łączy się z innymi modyfikatorami z przyciskiem. Assassin i Vigilante mogą go zgadnąć (host może to zmienić w ustawieniach).',
    settings: {
        ...probabilityOfAppearing(0),
    },
    abilities: [MiraCommonAbilities.None],
};

