import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import { MiraCommonAbilities } from '../abilities';

export const MiraHypnotistAbilities = {
    Hypnotise: {
        name: 'Hypnotise (Hipnotyzuj)',
        icon: '/images/mira/abilities/HypnotiseButton.png',
    },
    MassHysteria: {
        name: 'Mass Hysteria (Masowa histeria)',
        icon: '/images/mira/abilities/HysteriaClean.png',
    },
};

export const MiraHypnotist: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Support,
    name: 'Hypnotist',
    id: 'mira_hypnotist',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Hypnotist.png',
    description: 'Hypnotist może zahipnotyzować pobliskiego gracza (nie Impostora), każdego tylko raz. Podczas spotkania może uwolnić Mass Hysteria: od następnej rundy zahipnotyzowani widzą innych graczy w losowo zmienionej postaci (m.in. kamuflaż, morf, niewidzialność lub inny kształt ciała), w każdej kolejnej rundzie aż do spotkania, dopóki Hypnotist żyje, a po użyciu histerii nie można już nikogo hipnotyzować. W zależności od ustawień Hypnotist może też zabijać razem z drużyną.',
    settings: {
        ...probabilityOfAppearing(0),
        'Hypnotise Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Hypnotist Can Kill With Teammate': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraHypnotistAbilities.Hypnotise, MiraHypnotistAbilities.MassHysteria],
};
