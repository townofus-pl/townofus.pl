import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraCircumvent: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.ImpostorModifier,
    name: 'Circumvent',
    id: 'mira_circumvent',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/modifiers/Circumvent.png',
    description: 'Impostor z ograniczoną liczbą wejść do ventów, losowaną z zakresu ustawionego przez hosta. Gdy się skończą, nie możesz już ventować. Assassin i Vigilante mogą go zgadnąć (host może to zmienić w ustawieniach).',
    settings: {
        ...probabilityOfAppearing(0),
    },
    abilities: [MiraCommonAbilities.None],
};
