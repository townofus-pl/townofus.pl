import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraWarlock: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Warlock',
    id: 'mira_warlock',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Warlock.png',
    description: 'Warlock ładuje atak, gdy skończy się cooldown zabijania, a pełne naładowanie (100%) trwa określony w ustawieniach czas, który wydłuża się po każdym zabójstwie w poprzednim ciągu. Zabójstwo przed pełnym naładowaniem jest zwykłym zabójstwem i zeruje ładowanie, a zabójstwo przy 100% uruchamia krótki ciąg, w którym Warlock może zabić kilku graczy bez cooldownu (każdego tylko raz). Ładowanie zeruje się na początku każdej rundy.',
    settings: {
        ...probabilityOfAppearing(0),
            'Time It Takes To Fully Charge': {
                value: 25,
                type: SettingTypes.Time,
            },
            'Time Multiplier Added Per Kill For Next Charge': {
                value: 0.05,
                type: SettingTypes.Multiplier,
            },
            'Time It Takes To Use Full Charge': {
                value: 1,
                type: SettingTypes.Time,
            },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent],
};
