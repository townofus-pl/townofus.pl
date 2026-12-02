import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraDoomsayerAbilities = {
    Observe: {
        name: 'Observe (Obserwuj)',
        icon: '/images/mira/abilities/ObserveButton.png',
    },
    Guess: {
        name: 'Guess (Zgaduj)',
        icon: '/images/mira/abilities/Guess.png',
    },
};

export const MiraDoomsayer: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Evil,
    name: 'Doomsayer',
    id: 'mira_doomsayer',
    color: '#00FF80',
    team: Teams.Neutral,
    icon: '/images/mira/roles/Doomsayer.png',
    description: 'Doomsayer wygrywa, poprawnie zgadując role wymaganej liczby graczy na spotkaniach (domyślnie 3, a gdy żyje mniej niż 3 innych graczy: 2); trafiony gracz ginie, a błędne zgadnięcie nie zabija Doomsayera. W zależności od ustawień wszystkie zgadnięcia muszą paść w jednym spotkaniu i wszystkie być trafne (inaczej nikt nie ginie), a Observe daje na następnym spotkaniu wskazówkę o roli wybranego gracza. Po wygranej w zależności od ustawień kończy grę, odchodzi z niej albo nic się nie dzieje. Domyślnie żywy Doomsayer wstrzymuje koniec gry; gdy nie ma już kogo zgadywać albo wykonał wszystkie zgadnięcia (w trybie zgadywania po kolei), po następnym spotkaniu zostaje wyrzucony.',
    settings: {
        ...probabilityOfAppearing(0),
        'Observe Cooldown': {
            value: 20,
            type: SettingTypes.Time,
        },
        'Number Of Guesses Needed To Win': {
            value: 3,
            type: SettingTypes.Number,
        },
        'Doomsayer Can Guess Crew Investigative Roles': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Doomsayer Guesses All Roles At Once': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Kill Only The Last Victim': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Doomsayer Can\'t Observe': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Doomsayer Win': {
            value: 1,
            type: SettingTypes.Number,
            description: {
                0: 'Ends Game',
                1: 'Leaves In Victory',
                2: 'Nothing',
            },
        },
        'Hide Role On Win Notification': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Doomsayer Continues The Game': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraDoomsayerAbilities.Observe, MiraDoomsayerAbilities.Guess],
};

