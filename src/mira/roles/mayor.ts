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
    description: 'Mayor to rola, którą Politician przyjmuje po udanym ujawnieniu, więc nie jest losowany od początku gry. Jego głos liczy się potrójnie, a rola jest widoczna dla wszystkich także w trakcie rundy. Mayora nie można zabić zgadnięciem roli (Assassin ani Vigilante).',
    settings: {
        ...probabilityOfAppearing(0),
    },
    abilities: [MiraCommonAbilities.None],
};
