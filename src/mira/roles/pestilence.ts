import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraPestilenceAbilities = {
    Kill: {
        name: 'Kill (Zabij)',
        icon: '/images/mira/abilities/PestKillButton.png',
    },
    Vent: {
        name: 'Vent (Wejdź do wentylacji)',
        icon: '/images/mira/abilities/PestVentButton.png',
    },
};

export const MiraPestilence: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Pestilence',
    id: 'mira_pestilence',
    color: '#606870',
    team: Teams.Neutral,
    icon: '/images/mira/roles/Pestilence.png',
    description: 'Pestilence powstaje z Plaguebearer i wygrywa jako jedyny żywy zabójca, gdy zostaje w 1v1 z innym graczem (Neutral Benign się nie liczą). Jest nietykalny: atak na niego jest blokowany, a każdy, kto go zaatakuje lub wejdzie z nim w interakcję, ginie. Nie zabije go nawet śmierć Loversa. Jego roli nie można zgadnąć.',
    settings: {
        ...probabilityOfAppearing(0),
        'Pestilence Kill Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Pestilence Can Vent': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Instant Pestilence Chance': {
            value: 0,
            type: SettingTypes.Percentage,
        },
        'Announce Pestilence Transformation': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraPestilenceAbilities.Kill, MiraPestilenceAbilities.Vent],
};

