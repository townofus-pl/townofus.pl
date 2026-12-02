import {Role, RoleOrModifierTypes} from '@/constants/rolesAndModifiers';
import {ModSource} from '@/constants/modSources';
import {RoleSubgroups} from '@/constants/roleSubgroups';
import {Teams} from '@/constants/teams';
import {probabilityOfAppearing, SettingTypes} from '@/constants/settings';
import {MiraCommonAbilities} from '../abilities';

export const MiraAmbassadorAbilities = {
    Retrain: {
        name: 'Retrain (Przeszkol)',
        icon: '/images/mira/abilities/RetrainClean.png',
    },
};

export const MiraAmbassador: Role = {
    type: RoleOrModifierTypes.Role,
    source: ModSource.Mira,
    subgroup: RoleSubgroups.Power,
    name: 'Ambassador',
    id: 'mira_ambassador',
    color: '#FF1919',
    team: Teams.Impostor,
    icon: '/images/mira/roles/Ambassador.png',
    description: 'Ambassador może podczas spotkania wybrać siebie lub innego Impostora do przeszkolenia w inną rolę, a zmiana następuje na początku następnej rundy. Role Killing i Power mogą stać się dowolną dostępną rolą poza Power, a role Concealing i Support tylko rolami Concealing lub Support; roli, którą ma już inny Impostor, nie da się wybrać, a każdego gracza można przeszkolić tylko raz. W zależności od ustawień przeszkolenie wymaga określonej liczby zabójstw Ambassadora lub wybranego gracza, odpowiedniej rundy, przerwy między użyciami i zgody przeszkalanego.',
    settings: {
        ...probabilityOfAppearing(0),
        'Max Retrains Available': {
            value: 2,
            type: SettingTypes.Number,
        },
        'Retrain Requires Confirmation': {
            value: true,
            type: SettingTypes.Boolean,
        },
        'Kills Needed By Ambassador Or Teammate To Retrain': {
            value: 2,
            type: SettingTypes.Number,
        },
        'Round In Which Retraining Is Possible': {
            value: 2,
            type: SettingTypes.Number,
        },
        'Rounds Needed To Retrain Again': {
            value: 2,
            type: SettingTypes.Number,
        },
    },
    abilities: [MiraCommonAbilities.Kill, MiraCommonAbilities.Vent, MiraAmbassadorAbilities.Retrain],
};
