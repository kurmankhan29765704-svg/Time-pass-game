/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/GameEngine';
import { GameUI } from './components/GameUI';
import { GameState, CHARACTERS, CharacterConfig } from './game/constants';

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<GameEngine | null>(null);
  
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [stats, setStats] = useState({ score: 0, coins: 0 });
  const [highScore, setHighScore] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [unlockedIds, setUnlockedIds] = useState<string[]>(['classic']);
  const [activeChar, setActiveChar] = useState<CharacterConfig>(CHARACTERS[0]);

  // Load persistence
  useEffect(() => {
    const savedHighScore = localStorage.getItem('skyRunner_highScore');
    const savedCoins = localStorage.getItem('skyRunner_totalCoins');
    const savedUnlocked = localStorage.getItem('skyRunner_unlocked');
    const savedActive = localStorage.getItem('skyRunner_active');

    if (savedHighScore) setHighScore(parseInt(savedHighScore));
    if (savedCoins) setTotalCoins(parseInt(savedCoins));
    if (savedUnlocked) setUnlockedIds(JSON.parse(savedUnlocked));
    if (savedActive) {
      const char = CHARACTERS.find(c => c.id === savedActive);
      if (char) setActiveChar(char);
    }
  }, []);

  // Initialize game
  useEffect(() => {
    const initGame = () => {
      if (containerRef.current && !gameRef.current) {
        gameRef.current = new GameEngine(containerRef.current, (state, newStats) => {
          setGameState(state);
          setStats(newStats);
        });
        
        // Update player with current active char
        gameRef.current.initPlayer(activeChar);
      }
    };

    // Small delay to ensure container is measured correctly
    const timer = setTimeout(initGame, 100);
    return () => {
      clearTimeout(timer);
      gameRef.current?.dispose();
    };
  }, []);

  // Handle Game Over persistence
  useEffect(() => {
    if (gameState === GameState.GAMEOVER) {
      const newTotalCoins = totalCoins + stats.coins;
      setTotalCoins(newTotalCoins);
      localStorage.setItem('skyRunner_totalCoins', newTotalCoins.toString());

      if (stats.score > highScore) {
        setHighScore(Math.floor(stats.score));
        localStorage.setItem('skyRunner_highScore', Math.floor(stats.score).toString());
      }
    }
  }, [gameState]);

  const handleStart = () => gameRef.current?.start();
  const handlePause = () => gameRef.current?.pause();
  const handleResume = () => gameRef.current?.resume();
  const handleReset = () => gameRef.current?.reset();

  const handleSelectCharacter = (char: CharacterConfig) => {
    if (!unlockedIds.includes(char.id)) return;
    setActiveChar(char);
    localStorage.setItem('skyRunner_active', char.id);
    gameRef.current?.initPlayer(char);
  };

  const handleBuyCharacter = (char: CharacterConfig) => {
    if (totalCoins >= char.price) {
      const newCoins = totalCoins - char.price;
      const newUnlocked = [...unlockedIds, char.id];
      setTotalCoins(newCoins);
      setUnlockedIds(newUnlocked);
      localStorage.setItem('skyRunner_totalCoins', newCoins.toString());
      localStorage.setItem('skyRunner_unlocked', JSON.stringify(newUnlocked));
      handleSelectCharacter(char);
    }
  };

  const activeCharWithUnlocked = {
    ...activeChar,
    unlocked: unlockedIds.includes(activeChar.id)
  };

  const charsWithStatus = CHARACTERS.map(c => ({
    ...c,
    unlocked: unlockedIds.includes(c.id)
  }));

  return (
    <div className="w-full h-screen bg-black overflow-hidden relative">
      <div ref={containerRef} className="w-full h-full" />
      
      <GameUI 
        state={gameState}
        score={stats.score}
        coins={stats.coins}
        highScore={highScore}
        totalCoins={totalCoins}
        onStart={handleStart}
        onPause={handlePause}
        onResume={handleResume}
        onReset={handleReset}
        onSelectCharacter={handleSelectCharacter}
        onBuyCharacter={handleBuyCharacter}
        activeCharacter={charsWithStatus.find(c => c.id === activeChar.id) || charsWithStatus[0]}
        characters={charsWithStatus}
      />

      {/* Decorative vignette */}
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_150px_rgba(0,0,0,0.5)]" />
    </div>
  );
}
