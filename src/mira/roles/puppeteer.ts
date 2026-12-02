import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import { MiraCommonAbilities } from '../abilities';

export const MiraPuppeteerAbilities = {
    Control: {
        name: 'Control (Kontroluj)',
        icon: '/images/mira/abilities/ControlButton.png',
    },
};

export const MiraPuppeteer: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Power,
    name: 'Puppeteer',
    id: 'mira_puppeteer',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Puppeteer.png',
    description: 'Puppeteer może przejąć kontrolę nad wybranym graczem (Control) na czas z ustawień: steruje jego ruchem, a sam stoi w miejscu, a przejęty gracz nie może używać zdolności ani zgłaszać ciał. Control Kill zabija najbliższego gracza spoza Impostorów obok przejętego tak, jakby zrobił to on sam. Liczba przejęć jest ograniczona (w ustawieniach może być bez limitu), a w zależności od ustawień dodatkowe dostaje się za zabójstwa; poza przejęciem Puppeteer zabija normalnie.',
    settings: {
        ...probabilityOfAppearing(0),
        'Initial Control Uses': {
            value: 3,
            type: SettingTypes.Number,
        },
        'Kills Required For Additional Control Use': {
            value: 2,
            type: SettingTypes.Number,
        },
        'Puppeteer Location Hint Duration (For Victim)': {
            value: 3,
            type: SettingTypes.Time,
        },
        'Control Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Control Duration': {
            value: 10,
            type: SettingTypes.Time,
        },
        'Puppeteer Can Vent': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraPuppeteerAbilities.Control],
};
