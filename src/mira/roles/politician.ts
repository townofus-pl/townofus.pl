import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraPoliticianAbilities = {
    Campaign: {
        name: 'Campaign (Prowadź kampanię)',
        icon: '/images/mira/abilities/CampaignButton.png',
    },
    Reveal: {
        name: 'Reveal (Ujawnij)',
        icon: '/images/mira/abilities/RevealClean.png',
    },
};

export const MiraPolitician: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Power,
    name: 'Politician',
    id: 'mira_politician',
    color: '#660099',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Politician.png',
    description: 'Politician prowadzi kampanię zdolnością Campaign, oznaczając wybranych graczy; liczą się tylko oznaczeni żywi Crewmate’ci. Na spotkaniu może się ujawnić jako Mayor, jeśli skampanizował co najmniej połowę żywych Crewmate’ów (albo nie ma już innych). Nieudane ujawnienie nic nie daje, a w zależności od ustawień blokuje kampanię w następnej rundzie.',
    settings: {
        ...probabilityOfAppearing(0),
        'Campaign Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Prevent Campaigning on Failed Reveal': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraPoliticianAbilities.Campaign, MiraPoliticianAbilities.Reveal],
};
