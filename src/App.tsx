import React, { useState, useEffect } from 'react';
import MainMenu from './components/MainMenu';
import OptionsScreen from './components/OptionsScreen';
import LoreScreen from './components/LoreScreen';
import GameScreen from './components/GameScreen';
import { GameState, KeyBindings } from './types';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [isMuted, setIsMuted] = useState(false);
  const [keyBindings, setKeyBindings] = useState<KeyBindings>({
    moveLeft: 'ArrowLeft',
    moveRight: 'ArrowRight',
    jump: ' ',
    attack: 'f',
    dash: 'Shift',
  });

  // Load keybindings and sound preferences from local storage if they exist
  useEffect(() => {
    try {
      const savedBindings = localStorage.getItem('dansai_keybindings');
      if (savedBindings) {
        setKeyBindings(JSON.parse(savedBindings));
      }
      
      const savedMute = localStorage.getItem('dansai_mute');
      if (savedMute) {
        const parsedMute = JSON.parse(savedMute);
        setIsMuted(parsedMute);
        // Sync our audio service
        import('./utils/audio').then(({ audio }) => {
          if (parsedMute) {
            audio.mute();
          } else {
            audio.unmute();
          }
        });
      }
    } catch (e) {
      console.warn('Could not restore saved settings:', e);
    }
  }, []);

  // Save mute preference when updated
  const handleSetIsMuted = (muted: boolean) => {
    setIsMuted(muted);
    try {
      localStorage.setItem('dansai_mute', JSON.stringify(muted));
    } catch (e) {}
  };

  return (
    <div className="w-full min-h-screen bg-black">
      {gameState === 'MENU' && (
        <MainMenu
          setGameState={setGameState}
          isMuted={isMuted}
          setIsMuted={handleSetIsMuted}
        />
      )}

      {gameState === 'OPTIONS' && (
        <OptionsScreen
          setGameState={setGameState}
          keyBindings={keyBindings}
          setKeyBindings={setKeyBindings}
        />
      )}

      {gameState === 'LORE' && (
        <LoreScreen
          setGameState={setGameState}
          keyBindings={keyBindings}
        />
      )}

      {gameState === 'PLAYING' && (
        <GameScreen
          setGameState={setGameState}
          keyBindings={keyBindings}
          isMuted={isMuted}
          setIsMuted={handleSetIsMuted}
        />
      )}
    </div>
  );
}
