import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraOfficerAbilities = {
    Shoot: {
        name: 'Shoot (Strzelaj)',
        icon: '/images/mira/abilities/OfficerShootButton.png',
    },
    Load: {
        name: 'Load (Ładuj)',
        icon: '/images/mira/abilities/OfficerLoadButton.png',
    },
};

export const MiraOfficer: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Officer',
    id: 'mira_officer',
    color: '#4D99FF',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Officer.png',
    description: 'Officer strzela do graczy z ograniczonej puli nabojów, które musi najpierw załadować zdolnością Load; załadowane naboje przepadają na początku spotkania, a zostaje tylko jeden, jeśli załadował go w ciągu 10 sekund przed spotkaniem. Domyślnie może zabić tylko gracza, który już kogoś zabił, a strzał w niewinnego zabija go, lecz Officer traci możliwość ładowania i strzelania na określoną liczbę rund (w zależności od ustawień obowiązują też inne reguły niewinności i strzelania w pierwszej rundzie).',
    settings: {
        ...probabilityOfAppearing(0),
        'Shoot Cooldown': {
            value: 5,
            type: SettingTypes.Time,
        },
        'Load Cooldown': {
            value: 30,
            type: SettingTypes.Time,
        },
        'Can Self Report': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Allow Shooting in First Round': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Officer Can Only Shoot Players That Have Killed': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Crewmate Killing Roles are Innocent': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Non Killing Neutrals are Innocent': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Maximum Bullets in Total': {
            value: 9,
            type: SettingTypes.Number,
        },
        'Maximum Bullets at Once': {
            value: 3,
            type: SettingTypes.Number,
        },
        '# of Rounds to Shoot Again After Misfire': {
            value: 1,
            type: SettingTypes.Number,
        },
    },
    abilities: [MiraOfficerAbilities.Shoot, MiraOfficerAbilities.Load],
};
