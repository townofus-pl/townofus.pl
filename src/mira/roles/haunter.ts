import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import {MiraCommonAbilities} from '@/mira/abilities';

export const MiraHaunter: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Afterlife,
    name: 'Haunter',
    id: 'mira_haunter',
    color: '#D4D4D4',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Haunter.png',
    description: 'Haunter to duch zabitego Crewmate’a, który musi ukończyć swoje zadania i nie dać się złapać. Gdy zostanie mu określona liczba zadań, może zostać kliknięty (przez kogo, zależy od ustawień), a gdy zostanie ich jeszcze mniej, Impostorzy dostają alert, a Haunter strzałki do nich. Po ukończeniu wszystkich zadań Impostorzy dostają strzałkę wskazującą Haunter, a na następnym spotkaniu ich nicki są oznaczone dla wszystkich (w zależności od ustawień także nicki Neutralnych zabójców); kliknięty staje się zwykłym duchem.',
    settings: {
        ...probabilityOfAppearing(0),
        'Tasks Left Before Clickable': {
            value: 3,
            type: SettingTypes.Number,
        },
        'Tasks Left Before Alerted': {
            value: 1,
            type: SettingTypes.Number,
        },
        'Reveal Neutral Roles': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Can Be Clicked By': {
            value: 1,
            type: SettingTypes.Number,
            description: {
                0: 'Everyone',
                1: 'Non-Crew',
                2: 'Imps Only',
            },
        },
    },
    abilities: [MiraCommonAbilities.None],
    tip: 'Aby zmniejszyć ryzyko bycia klikniętym, najpierw domykaj długie taski i łącz zadania położone blisko siebie.',
};
