/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, RotateCcw, Pause, ShoppingBag, Trophy, Coins, ChevronLeft, ChevronRight } from 'lucide-react';
import { GameState, CHARACTERS, CharacterConfig } from '../game/constants';

interface GameUIProps {
  state: GameState;
  score: number;
  coins: number;
  highScore: number;
  totalCoins: number;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSelectCharacter: (char: CharacterConfig) => void;
  onBuyCharacter: (char: CharacterConfig) => void;
  activeCharacter: CharacterConfig;
  characters: CharacterConfig[];
}

export const GameUI: React.FC<GameUIProps> = ({
  state, score, coins, highScore, totalCoins,
  onStart, onPause, onResume, onReset, onSelectCharacter, onBuyCharacter, activeCharacter,
  characters
}) => {
  return (
    <div className="fixed inset-0 pointer-events-none flex flex-col font-sans select-none overflow-hidden">
      
      {/* HUD */}
      {state === GameState.PLAYING && (
        <div className="p-4 flex justify-between items-start pointer-events-auto">
          <div className="bg-black/40 backdrop-blur-md rounded-2xl p-4 text-white border border-white/20">
            <div className="text-xs uppercase tracking-widest opacity-60">Score</div>
            <div className="text-3xl font-bold font-mono">{score.toString().padStart(6, '0')}</div>
            <div className="flex items-center gap-2 mt-2">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span className="font-bold text-yellow-400">{coins}</span>
            </div>
          </div>
          <button 
            onClick={onPause}
            className="w-12 h-12 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20 active:scale-95 transition-transform"
          >
            <Pause />
          </button>
        </div>
      )}

      <AnimatePresence>
        {/* Main Menu */}
        {state === GameState.MENU && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-b from-sky-400/80 to-blue-600/80 backdrop-blur-sm pointer-events-auto flex flex-col items-center justify-center p-6 text-white text-center"
          >
            <motion.h1 
              initial={{ y: -50 }}
              animate={{ y: 0 }}
              className="text-7xl font-display uppercase tracking-wider mb-2 italic"
            >
              Sky Runner 3D
            </motion.h1>
            <div className="flex items-center gap-2 mb-12 opacity-80">
              <Trophy className="w-5 h-5 text-yellow-300" />
              <span className="text-xl">Best: {highScore}</span>
            </div>

            <button 
              onClick={onStart}
              className="group relative flex flex-col items-center gap-4 active:scale-95 transition-transform"
            >
              <div className="w-24 h-24 bg-white text-blue-600 rounded-full flex items-center justify-center shadow-2xl shadow-blue-900/50">
                <Play className="w-10 h-10 fill-current" />
              </div>
              <span className="text-xl font-bold uppercase tracking-widest">Start Running</span>
            </button>

            <div className="mt-16 grid grid-cols-2 gap-4 w-full max-w-sm">
                <button 
                  onClick={() => onSelectCharacter(activeCharacter)} // For now just opens char select logic? No, let's just make it a toggle
                  className="bg-black/20 rounded-xl p-4 flex flex-col items-center gap-2"
                >
                    <ShoppingBag className="w-6 h-6" />
                    <span className="text-xs uppercase font-bold">Characters</span>
                </button>
                <div className="bg-black/20 rounded-xl p-4 flex flex-col items-center gap-2">
                    <Coins className="w-6 h-6 text-yellow-400" />
                    <span className="text-lg font-bold">{totalCoins}</span>
                </div>
            </div>
          </motion.div>
        )}

        {/* Character Select Overlay */}
        {(state === GameState.CHARACTER_SELECT || (state === GameState.MENU && false)) && (
            <motion.div className="absolute inset-0 bg-black/90 pointer-events-auto">
                {/* Character selection logic here */}
            </motion.div>
        )}

        {/* Game Over */}
        {state === GameState.GAMEOVER && (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute inset-0 bg-red-600/90 backdrop-blur-lg pointer-events-auto flex flex-col items-center justify-center text-white"
          >
            <h2 className="text-5xl font-black uppercase mb-8">Wasted</h2>
            <div className="bg-black/20 rounded-3xl p-8 mb-8 text-center min-w-[240px]">
                <div className="text-sm opacity-60 uppercase mb-1">Final Score</div>
                <div className="text-5xl font-bold mb-4">{Math.floor(score)}</div>
                <div className="flex items-center justify-center gap-2 mt-4 text-yellow-400">
                    <Coins className="w-5 h-5" />
                    <span className="text-2xl font-bold">+{coins}</span>
                </div>
            </div>
            
            <button 
              onClick={onReset}
              className="flex items-center gap-3 bg-white text-red-600 px-8 py-4 rounded-full font-bold text-xl active:scale-95 transition-transform"
            >
              <RotateCcw className="w-6 h-6" />
              Try Again
            </button>
          </motion.div>
        )}

        {/* Pause Menu */}
        {state === GameState.PAUSED && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-md pointer-events-auto flex flex-col items-center justify-center text-white"
          >
            <h2 className="text-4xl font-black mb-12">Paused</h2>
            <div className="flex flex-col gap-4 w-64">
                <button onClick={onResume} className="w-full bg-blue-500 py-4 rounded-xl font-bold flex items-center justify-center gap-2">
                    <Play className="fill-current" /> Resume
                </button>
                <button onClick={onReset} className="w-full bg-white/10 py-4 rounded-xl font-bold flex items-center justify-center gap-2">
                    <RotateCcw /> Restart
                </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background for Character Select (Minimalist version) */}
      {state === GameState.MENU && (
          <div className="mt-auto p-8 pointer-events-auto">
              <div className="flex items-center justify-center gap-4 overflow-x-auto pb-4 no-scrollbar">
                  {characters.map(char => {
                      const isActive = activeCharacter.id === char.id;
                      return (
                          <div key={char.id} className="flex flex-col items-center gap-2">
                              <button 
                                onClick={() => char.unlocked ? onSelectCharacter(char) : onBuyCharacter(char)}
                                className={`flex-shrink-0 w-16 h-16 rounded-2xl flex items-center justify-center border-4 transition-all active:scale-90 ${
                                    isActive ? 'border-white scale-110 shadow-lg shadow-white/20' : 'border-transparent opacity-50'
                                }`}
                                style={{ backgroundColor: char.color }}
                              >
                                    {!char.unlocked && <Coins className="w-6 h-6 text-yellow-300" />}
                              </button>
                              {!char.unlocked && (
                                <span className="text-[10px] font-bold text-yellow-300 flex items-center gap-0.5">
                                    {char.price}
                                </span>
                              )}
                          </div>
                      )
                  })}
              </div>
              <p className="text-center text-white/60 text-xs font-bold uppercase tracking-widest">
                  {activeCharacter.name}
              </p>
          </div>
      )}
    </div>
  );
};
