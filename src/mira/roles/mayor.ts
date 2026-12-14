import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing} from '@/constants/settings';
import {MiraCommonAbilities} from '@/mira/abilities';

export const MiraMayor: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Power,
    name: 'Mayor',
    id: 'mira_mayor',
    color: '#660099',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Mayor.png',
    description: 'Politician może ujawnić się na spotkaniu jako Mayor po objęciu kampanią co najmniej połowy żywych członków załogi, z pominięciem Politicianów. Po ujawnieniu jego głos liczy się potrójnie, wszyscy widzą jego rolę również w rundzie i nie można go zabić przez odgadnięcie roli.',
    settings: {
        ...probabilityOfAppearing(0),
    },
    abilities: [MiraCommonAbilities.None],
};
