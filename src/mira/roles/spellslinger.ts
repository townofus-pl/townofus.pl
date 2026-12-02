import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import { MiraCommonAbilities } from '../abilities';

export const MiraSpellslingerAbilities = {
    Hex: {
        name: 'Hex',
        icon: '/images/mira/abilities/HexButton.png',
    },
    HexBomb: {
        name: 'Hex Bomb',
        icon: '/images/mira/abilities/HexBombButton.png',
    },
};

export const MiraSpellslinger: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Power,
    name: 'Spellslinger',
    id: 'mira_spellslinger',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Spellslinger.png',
    description: 'Spellslinger może nakładać hexy na graczy spoza Impostorów (Hex), ale liczba hexów jest ograniczona. Gdy wszyscy żywi gracze poza Impostorami są zaklęci, może uruchomić Hex Bombę, która po odliczaniu daje Impostorom zwycięstwo, jeśli Spellslinger wciąż żyje. Bomby nie da się zatrzymać inaczej niż zabijając Spellslingera, a każde spotkanie skraca pozostały czas o wartość z ustawień i ostrzega wszystkich o bombie.',
    settings: {
        ...probabilityOfAppearing(0),
        'Hex Cooldown': {
            value: 25,
            type: SettingTypes.Time,
        },
        'Max Hexes': {
            value: 5,
            type: SettingTypes.Number,
        },
        'Hex Bomb Countdown Duration': {
            value: 120,
            type: SettingTypes.Time,
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraSpellslingerAbilities.Hex, MiraSpellslingerAbilities.HexBomb],
};
