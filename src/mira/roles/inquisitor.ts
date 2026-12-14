import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraInquisitorAbilities = {
    Inquire: {
        name: 'Inquire (Wypytaj)',
        icon: '/images/mira/abilities/InquireButton.png',
    },
    Vanquish: {
        name: 'Vanquish (Zgładź)',
        icon: '/images/mira/abilities/InquisKillButton.png',
    },
};

export const MiraInquisitor: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Outlier,
    name: 'Inquisitor',
    id: 'mira_inquisitor',
    color: '#D94291',
    team: Teams.Neutral,
    icon: '/images/mira/roles/Inquisitor.png',
    description: 'Inquisitor zna role swoich celów i wygrywa, gdy wszystkie wyznaczone osoby zginą, niezależnie od tego, kto je wyeliminuje. Jeśli Inquire jest dostępne, podczas rundy wybiera gracza, a na spotkaniu dowiaduje się, czy to jeden z jego celów. Może też zabijać za pomocą Vanquish. Zabicie osoby spoza listy odbiera mu tę zdolność.',
    settings: {
        ...probabilityOfAppearing(0),
        'Vanquish Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Allow Vanquish in First Round': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Inquisitor Continues Game in Final 3': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Inquisitor Can\'t Inquire': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Inquire Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Max Number Of Inquiries': {
            value: 5,
            type: SettingTypes.Number,
        },
        'Amount Of Heretics Needed': {
            value: 3,
            type: SettingTypes.Number,
        },
        'Hide Role On Win Notification': {
            value: false,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraInquisitorAbilities.Vanquish, MiraInquisitorAbilities.Inquire],
};

