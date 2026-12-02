import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import {MiraCommonAbilities} from '@/mira/abilities';

export const MiraAurial: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Investigative,
    name: 'Aurial',
    id: 'mira_aurial',
    color: '#B34D99',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Aurial.png',
    description: 'Aurial czuje, gdy inny gracz w pobliżu użyje zdolności, i przez kilka sekund widzi strzałkę wskazującą miejsce jej użycia. Jeśli gracz był blisko, strzałka ma jego kolor, jeśli trochę dalej, jest biała; zabójstwa nie są wyczuwane.',
    settings: {
        ...probabilityOfAppearing(0),
        'Radiate Colour Range': {
            value: 0.5,
            type: SettingTypes.Multiplier,
        },
        'Max Radiate Range': {
            value: 1.5,
            type: SettingTypes.Multiplier,
        },
        'Sense Duration': {
            value: 10,
            type: SettingTypes.Time,
        },
    },
    abilities: [MiraCommonAbilities.None],
    tip: 'Najwięcej zyskasz, gdy trzymasz się blisko grupy graczy, bo łatwiej wtedy wychwycić częste użycia zdolności i rozróżnić typy zabójstw.',
};
