import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import { MiraCommonAbilities } from '../abilities';

export const MiraHerbalistAbilities = {
    Expose: {
        name: 'Expose (Ujawnij)',
        icon: '/images/mira/abilities/HerbExposeButton.png',
    },
    Confuse: {
        name: 'Confuse (Zdezorientuj)',
        icon: '/images/mira/abilities/HerbConfuseButton.png',
    },
    Protect: {
        name: 'Protect (Chroń)',
        icon: '/images/mira/abilities/HerbProtectButton.png',
    },
    ChangeHerb: {
        name: 'Change Herb (Zmień zioło)',
        icon: '/images/mira/abilities/TraitorSelect.png',
    },
};

export const MiraHerbalist: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Power,
    name: 'Herbalist',
    id: 'mira_herbalist',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Herbalist.png',
    description: (<>
        <p>Herbalist przełącza osobnym przyciskiem tryb głównego przycisku: Kill, Expose, Confuse i Protect. Zwykłe zabijanie to tryb Kill z normalnym cooldownem zabijania, a zioła mają wspólny cooldown z ustawień i osobne limity użyć (0 oznacza brak limitu).</p>
        <ul className="list-disc list-inside">
            <li>Expose ujawnia rolę pobliskiego gracza spoza Impostorów wszystkim Impostorom.</li>
            <li>Confuse po krótkim opóźnieniu sprawia, że ofiara przez pewien czas widzi wszystkich graczy w losowo zmienionym wyglądzie i bez nazw, do najbliższego spotkania.</li>
            <li>Protect chroni pobliskiego gracza, także innego Impostora, przez pewien czas tak jak bariera Clerica.</li>
        </ul>
    </>),
    settings: {
        ...probabilityOfAppearing(0),
        'Herb Cooldown': {
            value: 30,
            type: SettingTypes.Time,
        },
        'Max Expose Uses': {
            value: 3,
            type: SettingTypes.Number,
        },
        'Max Confuse Uses': {
            value: 5,
            type: SettingTypes.Number,
        },
        'Max Protect Uses': {
            value: 7,
            type: SettingTypes.Number,
        },
        'Confuse Delay': {
            value: 3,
            type: SettingTypes.Time,
        },
        'Confuse Duration': {
            value: 15,
            type: SettingTypes.Time,
        },
        'Protect Duration': {
            value: 15,
            type: SettingTypes.Time,
        },
        'Protected Player Sees Barrier': {
            value: false,
            type: SettingTypes.Boolean,
        },
        'Notify Herbalist Upon Attack': {
            value: true,
            type: SettingTypes.Boolean,
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraHerbalistAbilities.Expose, MiraHerbalistAbilities.Confuse, MiraHerbalistAbilities.Protect, MiraHerbalistAbilities.ChangeHerb],
};