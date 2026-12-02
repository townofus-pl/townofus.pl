import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraSixthSense: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.UniversalModifier,
    name: 'Sixth Sense',
    id: 'mira_sixth_sense',
    color: '#d9ff8c',
    team: Teams.All,
    icon: '/images/mira/modifiers/SixthSense.png',
    description: 'Dostajesz błysk na ekranie, gdy ktoś użyje na Tobie zdolności albo spróbuje Cię zabić. Tego modyfikatora nie da się zgadnąć.',
    settings: {
        ...probabilityOfAppearing(0),
    },
    abilities: [MiraCommonAbilities.None],
};

