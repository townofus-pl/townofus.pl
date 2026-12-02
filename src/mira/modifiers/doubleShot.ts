import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraDoubleShot: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.AssailantModifier,
    name: 'Double Shot',
    id: 'mira_double_shot',
    color: '#7e708f',
    team: Teams.Assailant,
    icon: '/images/mira/modifiers/DoubleShot.png',
    description: 'Assassin dostaje drugą szansę: pierwsza błędna próba zgadnięcia na spotkaniu nie kończy się jego śmiercią. Dostają go tylko Impostorzy i Neutral Killers z Assassinem. Assassin może go zgadnąć (host może to zmienić w ustawieniach), Vigilante nie.',
    settings: {
        ...probabilityOfAppearing(0),
    },
    abilities: [MiraCommonAbilities.None],
};
