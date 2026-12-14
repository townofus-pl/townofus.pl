import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraSwapperAbilities = {
    Swap: {
        name: 'Swap (Zamień)',
        icon: '/images/mira/abilities/SwapActive.png',
    },
};

export const MiraSwapper: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Power,
    name: 'Swapper',
    id: 'mira_swapper',
    color: '#66E666',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Swapper.png',
    description: 'Swapper wybiera podczas spotkania dwie osoby. Przy podliczaniu wyników głosy oddane na pierwszą liczą się drugiej i odwrotnie. Może to zmienić wynik głosowania.',
    settings: {
        ...probabilityOfAppearing(0),
        'Can Call Button': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraSwapperAbilities.Swap],
};
