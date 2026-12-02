/**
 * Bharat Ludo — Firebase Online Multiplayer Architecture
 *
 * Clean separation of concerns:
 * 1. Detects real Firebase configuration from Vite environment variables.
 * 2. Never simulates or fakes online matchmaking when Firebase backend config is absent.
 * 3. Provides complete room data models, deterministic room-code utilities,
 *    Firestore collection contracts, and repository interface ready to bind
 *    directly to `firebase/firestore` + `firebase/auth` once provisioned.
 */

import { PlayerColor, TokenState } from '../types/ludo';

export type OnlineRoomStatus = 'waiting' | 'playing' | 'finished';

export interface OnlinePlayerSlot {
  uid: string;
  name: string;
  avatarId: string;
  color: PlayerColor;
  ready: boolean;
  joinedAt: number;
}

export interface OnlineRoomDocument {
  roomCode: string; // 6-char uppercase alphanumeric (e.g. "BHR742")
  hostUid: string;
  maxPlayers: 2 | 3 | 4;
  status: OnlineRoomStatus;
  players: Record<string, OnlinePlayerSlot>;
  turnOrder: PlayerColor[];
  currentTurnIndex: number;
  diceValue: number;
  consecutiveSixes: number;
  tokens: TokenState[];
  winnerColor: PlayerColor | null;
  createdAt: number;
  updatedAt: number;
}

export interface OnlineMoveIntent {
  roomCode: string;
  actorUid: string;
  action: 'ROLL_DICE' | 'MOVE_TOKEN';
  tokenId?: string;
  clientTimestamp: number;
}

export interface OnlineRoomRepository {
  createRoom(host: { uid: string; name: string; avatarId: string }, maxPlayers: 2 | 3 | 4): Promise<OnlineRoomDocument>;
  joinRoom(roomCode: string, player: { uid: string; name: string; avatarId: string }): Promise<OnlineRoomDocument>;
  leaveRoom(roomCode: string, uid: string): Promise<void>;
  subscribeRoom(roomCode: string, onUpdate: (room: OnlineRoomDocument | null) => void): () => void;
  submitMove(intent: OnlineMoveIntent): Promise<void>;
}

export interface FirebaseConfigStatus {
  configured: boolean;
  missingKeys: string[];
  projectId: string | null;
}

const REQUIRED_ENV_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

/**
 * Inspects real runtime environment variables to verify whether Firebase is configured.
 * Returns `configured: false` whenever any required backend key is missing.
 */
export function getFirebaseOnlineStatus(): FirebaseConfigStatus {
  const env = import.meta.env as Record<string, string | undefined>;
  const missingKeys = REQUIRED_ENV_KEYS.filter((k) => {
    const val = env[k];
    return !val || val.trim().length === 0 || val.startsWith('MY_');
  });

  return {
    configured: missingKeys.length === 0,
    missingKeys: [...missingKeys],
    projectId: env.VITE_FIREBASE_PROJECT_ID?.trim() || null,
  };
}

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Generates an unambiguous 6-character room code (excludes O/0/I/1).
 */
export function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    const idx = Math.floor(Math.random() * ROOM_CODE_ALPHABET.length);
    code += ROOM_CODE_ALPHABET[idx];
  }
  return code;
}

/**
 * Validates user-entered 6-character room codes.
 */
export function isValidRoomCode(input: string): boolean {
  const normalized = input.trim().toUpperCase();
  return /^[A-Z2-9]{6}$/.test(normalized);
}

/**
 * Firestore collections & security blueprint documentation for deployment.
 */
export const FIREBASE_ARCHITECTURE_BLUEPRINT = {
  collections: [
    {
      path: 'rooms/{roomCode}',
      purposeHi: 'लाइव गेम रूम स्टेट, खिलाड़ी स्लॉट, पासे का मान और गोटियों की स्थिति',
    },
    {
      path: 'rooms/{roomCode}/events/{eventId}',
      purposeHi: 'चालों का क्रमबद्ध लॉग और एंटी-चीट टर्न सत्यापन',
    },
    {
      path: 'users/{uid}',
      purposeHi: 'खिलाड़ी प्रोफ़ाइल, सिक्के, लेवल और जीत का इतिहास (क्लाउड सिंक)',
    },
  ],
  requiredEnvKeys: [...REQUIRED_ENV_KEYS],
};
