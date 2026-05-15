/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const LANE_WIDTH = 2;
export const INITIAL_SPEED = 15;
export const SPEED_INCREMENT = 0.05;
export const MAX_SPEED = 40;
export const JUMP_FORCE = 12;
export const GRAVITY = 30;
export const SLIDE_DURATION = 800; // ms

export enum GameState {
  MENU,
  PLAYING,
  PAUSED,
  GAMEOVER,
  CHARACTER_SELECT
}

export interface CharacterConfig {
  id: string;
  name: string;
  color: string;
  price: number;
  unlocked: boolean;
  shape: 'box' | 'cylinder' | 'sphere';
}

export const CHARACTERS: CharacterConfig[] = [
  { id: 'classic', name: 'Original', color: '#ffcc00', price: 0, unlocked: true, shape: 'box' },
  { id: 'neon', name: 'Neon Runner', color: '#00ffcc', price: 100, unlocked: false, shape: 'cylinder' },
  { id: 'lava', name: 'Lava Golem', color: '#ff4400', price: 250, unlocked: false, shape: 'box' },
  { id: 'ghost', name: 'Stardust', color: '#ffffff', price: 500, unlocked: false, shape: 'sphere' },
];
