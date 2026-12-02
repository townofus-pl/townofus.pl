import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraPlaguebearerAbilities = {
    Infect: {
        name: 'Infect (Zaraż)',
        icon: '/images/mira/abilities/InfectButton.png',
    },
};

export const MiraPlaguebearer: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Plaguebearer',
    id: 'mira_plaguebearer',
    color: '#E6FFB3',
    team: Teams.Neutral,
    icon: '/images/mira/roles/Plaguebearer.png',
    description: 'Plaguebearer nie zabija: zaraża graczy zdolnością Infect, a infekcja rozprzestrzenia się też przez interakcje między graczami, w tym zgłaszanie zarażonych ciał. Gdy zarazi wszystkich pozostałych żywych graczy, zmienia się w Pestilence (w zależności od ustawień może nim zostać od początku z pewną szansą) i dopiero wtedy zabija. Wygrywa jako jedyny żywy zabójca, gdy zostaje w 1v1 z innym graczem (Neutral Benign się nie liczą).',
    settings: {
        ...probabilityOfAppearing(0),
        'Instant Pestilence Chance': {
            value: 0,
            type: SettingTypes.Percentage,
        },
        'Infect Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Announce Pestilence Transformation': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Pestilence Kill Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Pestilence Can Vent': {
            value: false,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraPlaguebearerAbilities.Infect],
};
