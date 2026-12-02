import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import { MiraCommonAbilities } from '../abilities';

export const MiraJanitorAbilities = {
    Clean: {
        name: 'Clean (Posprzątaj)',
        icon: '/images/mira/abilities/CleanButton.png',
    },
};

export const MiraJanitor: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Support,
    name: 'Janitor',
    id: 'mira_janitor',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Janitor.png',
    description: 'Janitor może sprzątać martwe ciała: po krótkim opóźnieniu, w którym musi stać przy ciele, ciało znika i nie można go zgłosić, a na panelu Vitals wygląda zgodnie z ustawieniem hosta (jako brakujące, martwe lub rozłączone). Sprzątanie ma własny cooldown, który w zależności od ustawień łączy się z cooldownem zabijania, i może mieć limit użyć. W zależności od ustawień Janitor może też zabijać razem z drużyną.',
    settings: {
        ...probabilityOfAppearing(0),
        'Clean Uses Per Game': {
            value: 0,
            type: SettingTypes.Number,
            description: {
                0: '∞',               
            },
        },
        'Clean Cooldown': {
            value: 40,
            type: SettingTypes.Time,
        },
        'Clean Delay': {
            value: 2.5,
            type: SettingTypes.Time,
        },
        'Reset Kill & Clean Cooldowns Together': {
            value: 1,
            type: SettingTypes.Number,
            description: {
                0: 'Unlinked',
                1: 'With Teammates',
                2: 'Always',
            },
        },
        'Janitor Can Kill With Teammate': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraJanitorAbilities.Clean],
};
