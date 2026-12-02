export interface AvatarOption {
  id: string;
  labelHi: string;
  type: 'image' | 'svg';
  imageSrc?: string;
  bgGradient: string;
  accentColor: string;
}

export const BACKDROP_IMAGE_SRC = '/src/assets/images/bharat_ludo_backdrop_1795933994321.jpg';

export const AVATARS: AvatarOption[] = [
  {
    id: 'maharaja',
    labelHi: 'महाराजा',
    type: 'image',
    imageSrc: '/src/assets/images/avatar_maharaja_1795933995196.jpg',
    bgGradient: 'from-blue-900 to-indigo-950',
    accentColor: '#F59E0B',
  },
  {
    id: 'maharani',
    labelHi: 'महारानी',
    type: 'image',
    imageSrc: '/src/assets/images/avatar_maharani_1795933996888.jpg',
    bgGradient: 'from-rose-900 to-amber-950',
    accentColor: '#10B981',
  },
  {
    id: 'yuva',
    labelHi: 'आर्यन',
    type: 'image',
    imageSrc: '/src/assets/images/avatar_yuva_mitra_1795933997008.jpg',
    bgGradient: 'from-teal-800 to-emerald-950',
    accentColor: '#FBBF24',
  },
  {
    id: 'priya',
    labelHi: 'काव्या',
    type: 'image',
    imageSrc: '/src/assets/images/avatar_priya_1795933996586.jpg',
    bgGradient: 'from-indigo-900 to-fuchsia-950',
    accentColor: '#F472B6',
  },
  {
    id: 'mor',
    labelHi: 'मयूर',
    type: 'svg',
    bgGradient: 'from-cyan-900 to-blue-950',
    accentColor: '#38BDF8',
  },
  {
    id: 'kamal',
    labelHi: 'कमल',
    type: 'svg',
    bgGradient: 'from-pink-900 to-rose-950',
    accentColor: '#FB7185',
  },
  {
    id: 'gajraj',
    labelHi: 'गजराज',
    type: 'svg',
    bgGradient: 'from-amber-800 to-orange-950',
    accentColor: '#F59E0B',
  },
  {
    id: 'chakra',
    labelHi: 'सूर्य',
    type: 'svg',
    bgGradient: 'from-orange-800 to-red-950',
    accentColor: '#FDE047',
  },
];

export const DEFAULT_BOT_PROFILES = [
  { name: 'काव्या (बॉट)', avatarId: 'priya' },
  { name: 'आर्यन (बॉट)', avatarId: 'yuva' },
  { name: 'विक्रम (बॉट)', avatarId: 'maharani' },
];

export const DEFAULT_LOCAL_PLAYERS = [
  { name: 'खिलाड़ी 1', avatarId: 'maharaja' },
  { name: 'खिलाड़ी 2', avatarId: 'maharani' },
  { name: 'खिलाड़ी 3', avatarId: 'yuva' },
  { name: 'खिलाड़ी 4', avatarId: 'priya' },
];

export function getAvatarById(id: string): AvatarOption {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}
