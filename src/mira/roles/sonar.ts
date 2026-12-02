import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraSonarAbilities = {
    Track: {
        name: 'Track (Śledź)',
        icon: '/images/mira/abilities/TrackButton.png',
    },
};

export const MiraSonar: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Investigative,
    name: 'Sonar',
    id: 'mira_sonar',
    color: '#4ECF88',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Sonar.png',
    description: 'Sonar może oznaczać graczy zdolnością Track (ograniczona liczba użyć) i widzi kolorowy wskaźnik ich pozycji (domyślnie pulsujący, w ustawieniach lokalnych także strzałki), odświeżany co kilka sekund. Wskaźnik znika, gdy oznaczony gracz zginie (w zależności od ustawień z dźwiękiem), a oznaczenia mogą się resetować po każdej rundzie.',
    settings: {
        ...probabilityOfAppearing(0),
        'Track Cooldown': {
            value: 20,
            type: SettingTypes.Time,
        },
        'Initial Number Of Tracks': {
            value: 5,
            type: SettingTypes.Number,
        },
        'Arrow Update Interval': {
            value: 5,
            type: SettingTypes.Time,
        },
        'Trackers Make Sound On Death': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Trackers Reset After Each Round': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Get More Uses From Completing Tasks': {
            value: false,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraSonarAbilities.Track],
    tip: 'Nie oznaczaj wszystkich naraz, bo szybko stracisz czytelność; śledź głównie najbardziej podejrzane cele lub graczy zagrożonych śmiercią.',
};
