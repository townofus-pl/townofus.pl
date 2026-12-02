import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraOracleAbilities = {
    Bless: {
        name: 'Bless (Błogosław)',
        icon: '/images/mira/abilities/BlessButton.png',
    },
    Confess: {
        name: 'Confess (Wyspowiadaj)',
        icon: '/images/mira/abilities/ConfessButton.png',
    },
};

export const MiraOracle: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Protective,
    name: 'Oracle',
    id: 'mira_oracle',
    color: '#BF00BF',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Oracle.png',
    description: 'Oracle może użyć Confess na graczu: na następnym spotkaniu dostaje trzy nicki, wśród których co najmniej jedna osoba jest zła (które role Neutralne się liczą, zależy od ustawień). Jeśli Oracle zginie, frakcja wyspowiadanego gracza zostaje ujawniona wszystkim z dokładnością zależną od ustawień. Zdolnością Bless chroni gracza przed wyrzuceniem i zabiciem przez zgadnięcie roli podczas spotkania.',
    settings: {
        ...probabilityOfAppearing(0),
        'Confess Cooldown': {
            value: 20,
            type: SettingTypes.Time,
        },
        'Bless Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Reveal Accuracy': {
            value: 80,
            type: SettingTypes.Percentage,
        },
        'Neutral Benign Show Up As Evil': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Neutral Evils Show Up As Evil': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Neutral Killers Show Up As Evil': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Neutral Outliers Show Up As Evil': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraOracleAbilities.Bless, MiraOracleAbilities.Confess],
};
