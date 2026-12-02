import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';

export const MiraDeputyAbilities = {
    Camp: {
        name: 'Camp (Pilnuj)',
        icon: '/images/mira/abilities/CampButton.png',
    },
    Shoot: {
        name: 'Shoot (Strzał)',
        icon: '/images/mira/abilities/Shoot.png',
    },
};

export const MiraDeputy: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Killing,
    name: 'Deputy',
    id: 'mira_deputy',
    color: '#FFCC00',
    team: Teams.Crewmate,
    icon: '/images/mira/roles/Deputy.png',
    description: 'Deputy może oznaczyć gracza zdolnością Camp (raz na rundę, oznaczenie znika po spotkaniu). Gdy ktoś zabije oznaczonego gracza, Deputy dostaje alert, a na następnym spotkaniu może raz strzelić do podejrzewanego zabójcy: trafienie go zabija, pudło nie ma konsekwencji. W zależności od ustawień zabójca jest ostrzegany o oznaczeniu, a po udanym strzale ujawniana jest rola albo sam Deputy.',
    settings: {
        ...probabilityOfAppearing(0),
        'Warn Killer Upon Killing Camped Target': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Reveal Deputy Upon Succesful Shot': {
            value: 2,
            type: SettingTypes.Number,
            description: {
                0: 'Disabled',
                1: 'Announce Role',
                2: 'Reveal Deputy',
            },
        },
    },
    abilities: [MiraDeputyAbilities.Camp, MiraDeputyAbilities.Shoot],
};
