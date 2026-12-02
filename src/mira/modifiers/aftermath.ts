import {Modifier, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraAftermath: Modifier = {
    type: RoleOrModifierTypes.Modifier,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.CrewmateModifier,
    name: 'Aftermath',
    id: 'mira_aftermath',
    color: '#A6FFA6',
    team: Teams.Crewmate,
    icon: '/images/mira/modifiers/Aftermath.png',
    description: 'Gdy zostaniesz zabity poza spotkaniem, zabójca jest zmuszony natychmiast użyć jednej ze swoich gotowych zdolności (nie każda zdolność się do tego nadaje). Jeśli zdolność wymaga celu, celem jest twoje ciało albo sam zabójca. Assassin może go zgadnąć (host może to zmienić w ustawieniach), Vigilante nie.',
    settings: {
        ...probabilityOfAppearing(0),
    },
    abilities: [MiraCommonAbilities.None],
};

