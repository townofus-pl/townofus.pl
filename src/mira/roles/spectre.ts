import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraSpectreAbilities = {
    Spook: {
        name: 'Spook (Nawiedź)',
        icon: '/images/mira/abilities/PhantomSpookButton.png',
    },
};

export const MiraSpectre: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Afterlife,
    name: 'Spectre',
    id: 'mira_spectre',
    color: '#662961',
    team: Teams.Neutral,
    icon: '/images/mira/roles/Spectre.png',
    description: 'Spectre to rola pośmiertna: po śmierci gracza z roli neutralnej, który nie wygrał (i nie został właśnie wyrzucony), może on wrócić jako Spectre (szansa i liczba zależą od ustawień). Wygrywa, gdy wykona wszystkie zadania, zanim żywy gracz go kliknie (kliknąć można go dopiero, gdy zostanie mu najwyżej tyle zadań, ile w ustawieniu, domyślnie 3). Wygrana liczy się od razu po ukończeniu zadań: w zależności od ustawień kończy grę, daje jeden Spook zabijający wybranego gracza albo nic nie zmienia, a gra toczy się dalej.',
    settings: {
        ...probabilityOfAppearing(0),
        'Tasks Left Before Clickable': {
            value: 3,
            type: SettingTypes.Number,
        },
        'Spectre Win': {
            value: 'Nothing',
            type: SettingTypes.Text,
            description: {
                0: 'Nothing',
                1: 'Ends Game',
                2: 'Spooks',
            },
        },
    },
    abilities: [MiraSpectreAbilities.Spook],
};

