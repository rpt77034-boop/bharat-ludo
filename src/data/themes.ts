import { PlayerColor, ThemeId } from '../types/ludo';

export interface FestivalTheme {
  id: ThemeId;
  nameHi: string;
  subtitleHi: string;
  cost: number; // 0 means free
  safeMotif: 'diya' | 'rangoli' | 'chakra' | 'star';
  shellBg: string; // CSS gradient for full app shell
  surfaceBg: string; // Panel surface bg
  surfaceBorder: string;
  accentGold: string;
  accentPrimary: string;
  accentSecondary: string;
  boardFrameBg: string;
  boardFrameBorder: string;
  boardCellLight: string;
  boardCellAlt: string;
  boardGridStroke: string;
  safeCellBg: string;
  safeCellStroke: string;
  centerBg: string;
  zoneColors: Record<
    PlayerColor,
    {
      main: string;
      light: string;
      dark: string;
      tokenFill: string;
      tokenRim: string;
      nameHi: string;
    }
  >;
}

export const FESTIVAL_THEMES: Record<ThemeId, FestivalTheme> = {
  diwali: {
    id: 'diwali',
    nameHi: 'दीपावली उत्सव',
    subtitleHi: 'दीयों की रोशनी और शाही सुनहरा संगम',
    cost: 0,
    safeMotif: 'diya',
    shellBg: 'radial-gradient(circle at 50% 18%, #2A1648 0%, #160A29 58%, #0C0518 100%)',
    surfaceBg: 'rgba(30, 17, 54, 0.88)',
    surfaceBorder: 'rgba(245, 189, 77, 0.34)',
    accentGold: '#F5BD4D',
    accentPrimary: '#FF7A00',
    accentSecondary: '#16A34A',
    boardFrameBg: '#3D1E0A',
    boardFrameBorder: '#EAB308',
    boardCellLight: '#FFFBF2',
    boardCellAlt: '#FFF3D6',
    boardGridStroke: '#C9A875',
    safeCellBg: '#FEF0C7',
    safeCellStroke: '#D97706',
    centerBg: '#2A1648',
    zoneColors: {
      red: {
        main: '#D92D20',
        light: '#FEE4E2',
        dark: '#912018',
        tokenFill: '#EF4444',
        tokenRim: '#FEE2E2',
        nameHi: 'लाल',
      },
      green: {
        main: '#15803D',
        light: '#DCFCE7',
        dark: '#14532D',
        tokenFill: '#22C55E',
        tokenRim: '#DCFCE7',
        nameHi: 'हरा',
      },
      yellow: {
        main: '#EAB308',
        light: '#FEF9C3',
        dark: '#A16207',
        tokenFill: '#FACC15',
        tokenRim: '#FEF9C3',
        nameHi: 'पीला',
      },
      blue: {
        main: '#1D4ED8',
        light: '#DBEAFE',
        dark: '#1E3A8A',
        tokenFill: '#3B82F6',
        tokenRim: '#DBEAFE',
        nameHi: 'नीला',
      },
    },
  },
  rajasthan: {
    id: 'rajasthan',
    nameHi: 'राजस्थान विरासत',
    subtitleHi: 'शाही हवेली, केसरिया और पीतल की नक्काशी',
    cost: 0,
    safeMotif: 'star',
    shellBg: 'radial-gradient(circle at 50% 18%, #541B22 0%, #2D0D13 58%, #18060A 100%)',
    surfaceBg: 'rgba(58, 18, 25, 0.90)',
    surfaceBorder: 'rgba(234, 179, 8, 0.36)',
    accentGold: '#F2C14E',
    accentPrimary: '#EA580C',
    accentSecondary: '#0F766E',
    boardFrameBg: '#4A200D',
    boardFrameBorder: '#D99B26',
    boardCellLight: '#FDF8EE',
    boardCellAlt: '#F7ECD5',
    boardGridStroke: '#B89566',
    safeCellBg: '#FDECC8',
    safeCellStroke: '#B45309',
    centerBg: '#43141B',
    zoneColors: {
      red: {
        main: '#C2272D',
        light: '#FDE8E8',
        dark: '#7F1D1D',
        tokenFill: '#E11D48',
        tokenRim: '#FFE4E6',
        nameHi: 'लाल',
      },
      green: {
        main: '#0F766E',
        light: '#CCFBF1',
        dark: '#115E59',
        tokenFill: '#14B8A6',
        tokenRim: '#CCFBF1',
        nameHi: 'हरा',
      },
      yellow: {
        main: '#D97706',
        light: '#FEF3C7',
        dark: '#92400E',
        tokenFill: '#F59E0B',
        tokenRim: '#FEF3C7',
        nameHi: 'पीला',
      },
      blue: {
        main: '#1E40AF',
        light: '#DBEAFE',
        dark: '#1E3A8A',
        tokenFill: '#2563EB',
        tokenRim: '#DBEAFE',
        nameHi: 'नीला',
      },
    },
  },
  holi: {
    id: 'holi',
    nameHi: 'होली रंगोत्सव',
    subtitleHi: 'गुलाल, रंगोली और उत्सवी रंगों की बहार',
    cost: 150,
    safeMotif: 'rangoli',
    shellBg: 'radial-gradient(circle at 50% 15%, #3B124E 0%, #1F0B35 55%, #100622 100%)',
    surfaceBg: 'rgba(46, 16, 68, 0.88)',
    surfaceBorder: 'rgba(244, 114, 182, 0.40)',
    accentGold: '#FDE047',
    accentPrimary: '#EC4899',
    accentSecondary: '#14B8A6',
    boardFrameBg: '#4A1259',
    boardFrameBorder: '#F59E0B',
    boardCellLight: '#FFFDF7',
    boardCellAlt: '#FDF2F8',
    boardGridStroke: '#C084FC',
    safeCellBg: '#FCE7F3',
    safeCellStroke: '#DB2777',
    centerBg: '#3B0764',
    zoneColors: {
      red: {
        main: '#E11D48',
        light: '#FFE4E6',
        dark: '#9F1239',
        tokenFill: '#F43F5E',
        tokenRim: '#FFE4E6',
        nameHi: 'लाल',
      },
      green: {
        main: '#16A34A',
        light: '#DCFCE7',
        dark: '#166534',
        tokenFill: '#22C55E',
        tokenRim: '#DCFCE7',
        nameHi: 'हरा',
      },
      yellow: {
        main: '#F59E0B',
        light: '#FEF3C7',
        dark: '#B45309',
        tokenFill: '#FBBF24',
        tokenRim: '#FEF3C7',
        nameHi: 'पीला',
      },
      blue: {
        main: '#0284C7',
        light: '#E0F2FE',
        dark: '#075985',
        tokenFill: '#0EA5E9',
        tokenRim: '#E0F2FE',
        nameHi: 'नीला',
      },
    },
  },
  independence: {
    id: 'independence',
    nameHi: 'स्वतंत्रता दिवस',
    subtitleHi: 'केसरिया, श्वेत, हरा और अशोक चक्र गौरव',
    cost: 200,
    safeMotif: 'chakra',
    shellBg: 'radial-gradient(circle at 50% 15%, #10254B 0%, #091732 58%, #060E21 100%)',
    surfaceBg: 'rgba(13, 32, 66, 0.90)',
    surfaceBorder: 'rgba(255, 153, 51, 0.42)',
    accentGold: '#FF9933',
    accentPrimary: '#FF9933',
    accentSecondary: '#138808',
    boardFrameBg: '#0E244D',
    boardFrameBorder: '#FF9933',
    boardCellLight: '#FFFFFF',
    boardCellAlt: '#F1F5F9',
    boardGridStroke: '#94A3B8',
    safeCellBg: '#EFF6FF',
    safeCellStroke: '#1D4ED8',
    centerBg: '#0B1D42',
    zoneColors: {
      red: {
        main: '#EA580C',
        light: '#FFEDD5',
        dark: '#9A3412',
        tokenFill: '#FF7722',
        tokenRim: '#FFEDD5',
        nameHi: 'केसरिया',
      },
      green: {
        main: '#138808',
        light: '#DCFCE7',
        dark: '#0F5E06',
        tokenFill: '#16A34A',
        tokenRim: '#DCFCE7',
        nameHi: 'हरा',
      },
      yellow: {
        main: '#D97706',
        light: '#FEF3C7',
        dark: '#92400E',
        tokenFill: '#F59E0B',
        tokenRim: '#FEF3C7',
        nameHi: 'स्वर्ण',
      },
      blue: {
        main: '#1E3A8A',
        light: '#DBEAFE',
        dark: '#172554',
        tokenFill: '#2563EB',
        tokenRim: '#DBEAFE',
        nameHi: 'नीला',
      },
    },
  },
};

export const THEME_LIST: FestivalTheme[] = [
  FESTIVAL_THEMES.diwali,
  FESTIVAL_THEMES.rajasthan,
  FESTIVAL_THEMES.holi,
  FESTIVAL_THEMES.independence,
];

export function getThemeById(id: ThemeId): FestivalTheme {
  return FESTIVAL_THEMES[id] ?? FESTIVAL_THEMES.diwali;
}
