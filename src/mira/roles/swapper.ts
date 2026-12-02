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
    description: 'Swapper wybiera na spotkaniu dwóch żywych graczy, a na końcu głosowania ich głosy zostają zamienione, więc jeśli pierwszy dostał najwięcej głosów, wyrzucony zostaje drugi. W zależności od ustawień Swapper może wywoływać spotkania przyciskiem awaryjnym.',
    settings: {
        ...probabilityOfAppearing(0),
        'Can Call Button': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraSwapperAbilities.Swap],
};
