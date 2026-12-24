import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {MiraCommonAbilities} from '../abilities';

export const MiraDeath: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Evil,
    name: 'Death',
    id: 'mira_death',
    color: '#4C4C54',
    team: Teams.Neutral,
    icon: '/images/mira/roles/Death.png',
    description: 'Death powstaje z Soul Collectora, który zebrał wymaganą liczbę dusz. Tej roli nie można wylosować na początku gry. Wszyscy gracze dowiadują się o jej pojawieniu. Death wygrywa, jeśli przeżyje jedno spotkanie. Zależnie od ustawień gra wtedy się kończy, Death odchodzi i skazuje wybranego gracza na śmierć albo tylko odchodzi.',
    // The odds and the options belong to the Soul Collector.
    settings: {},
    abilities: [MiraCommonAbilities.None],
};
