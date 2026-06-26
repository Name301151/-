import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Play, Settings, BookOpen, Volume2, VolumeX, Flame, Sparkles } from 'lucide-react';
import { GameState } from '../types';
import { audio } from '../utils/audio';

interface MainMenuProps {
  setGameState: (state: GameState) => void;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
}

export default function MainMenu({ setGameState, isMuted, setIsMuted }: MainMenuProps) {
  const [ambientSpirits, setAmbientSpirits] = useState<{ id: number; x: number; y: number; size: number; duration: number; delay: number }[]>([]);

  useEffect(() => {
    // Generate peaceful ambient floating spirit particles
    const spirits = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 5 + 2,
      duration: Math.random() * 12 + 6,
      delay: Math.random() * 4,
    }));
    setAmbientSpirits(spirits);

    // Play BGM if not muted
    if (!isMuted) {
      audio.startBGM();
    }
  }, []);

  const handleToggleMute = () => {
    const muted = audio.toggleMute();
    setIsMuted(muted);
    audio.playSelect();
    if (!muted) {
      audio.startBGM();
    }
  };

  const handleMenuClick = (targetState: GameState) => {
    audio.playSelect();
    if (targetState === 'PLAYING' && !isMuted) {
      audio.startBGM();
    }
    setGameState(targetState);
  };

  const playHoverSfx = () => {
    audio.playHover();
  };

  return (
    <div className="relative min-h-screen w-full bg-[#000000] flex flex-col md:flex-row overflow-hidden select-none text-white font-sans">
      
      {/* Background Radial Gradient Atmosphere */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#1a1a1a_0%,#000000_100%)]" />
        
        {/* Floating spirits/fireflies */}
        {ambientSpirits.map((spirit) => (
          <motion.div
            key={spirit.id}
            className="absolute rounded-full bg-gradient-to-t from-orange-600/30 to-amber-500/40 blur-[1px]"
            style={{
              left: `${spirit.x}%`,
              top: `${spirit.y}%`,
              width: `${spirit.size}px`,
              height: `${spirit.size}px`,
            }}
            animate={{
              y: ['0vh', '-110vh'],
              x: ['0vw', `${(Math.random() - 0.5) * 12}vw`],
              opacity: [0, 0.7, 0.7, 0],
            }}
            transition={{
              duration: spirit.duration,
              repeat: Infinity,
              delay: spirit.delay,
              ease: 'easeInOut',
            }}
          />
        ))}

        {/* Outer ambient glow from the sacred mask */}
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-orange-600/5 rounded-full blur-[120px] animate-pulse" />
      </div>

      {/* LEFT SIDE PANEL: Clean, elegant, dark side-panel */}
      <div className="w-full md:w-[420px] px-8 py-12 md:p-16 flex flex-col justify-center z-10 bg-gradient-to-b md:bg-gradient-to-r from-black via-black/90 to-transparent border-r border-zinc-900/50 relative">
        
        {/* Logo Container */}
        <div className="mb-6 flex justify-center md:justify-start">
          <img
            src="https://res.cloudinary.com/dsucg33fv/image/upload/v1782439979/logo_fj2ctz.png"
            alt="Dan Sai Logo"
            className="w-[150px] sm:w-[170px] h-auto object-contain drop-shadow-[0_0_20px_rgba(249,115,22,0.45)]"
          />
        </div>

        {/* Game Title with Kanit Font and precise Artistic styling */}
        <div className="mb-10 text-center md:text-left">
          <h1
            className="text-[44px] sm:text-[52px] font-extrabold tracking-tight text-[#f97316] leading-[0.95]"
            style={{ fontFamily: "'Kanit', sans-serif" }}
          >
            DAN SAI
            <br />
            ADVENTURE
          </h1>
          <p className="text-xs text-stone-500 font-mono mt-3 tracking-[0.2em] uppercase">
            // PHI TA KHON CHAMPIONSHIP
          </p>
        </div>

        {/* Menu Items with Left Border Styling from design theme */}
        <div className="flex flex-col space-y-3 w-full max-w-sm">
          
          <button
            id="btn-play-game"
            onClick={() => handleMenuClick('PLAYING')}
            onMouseEnter={playHoverSfx}
            className="group w-full text-left font-sans text-[20px] font-bold py-3 px-6 border-l-4 border-transparent hover:border-[#f97316] hover:bg-orange-500/10 hover:text-[#f97316] transition-all duration-300 text-stone-200 tracking-wider flex items-center justify-between cursor-pointer"
          >
            <span className="uppercase">START JOURNEY</span>
            <Play className="w-4 h-4 opacity-0 group-hover:opacity-100 text-[#f97316] transition-all duration-300 transform translate-x-[-10px] group-hover:translate-x-0" />
          </button>

          <button
            id="btn-options"
            onClick={() => handleMenuClick('OPTIONS')}
            onMouseEnter={playHoverSfx}
            className="group w-full text-left font-sans text-[20px] font-bold py-3 px-6 border-l-4 border-transparent hover:border-[#f97316] hover:bg-orange-500/10 hover:text-[#f97316] transition-all duration-300 text-stone-200 tracking-wider flex items-center justify-between cursor-pointer"
          >
            <span className="uppercase">OPTIONS</span>
            <Settings className="w-4 h-4 opacity-0 group-hover:opacity-100 text-[#f97316] transition-all duration-300 animate-spin-slow" />
          </button>

          <button
            id="btn-lore"
            onClick={() => handleMenuClick('LORE')}
            onMouseEnter={playHoverSfx}
            className="group w-full text-left font-sans text-[20px] font-bold py-3 px-6 border-l-4 border-transparent hover:border-[#f97316] hover:bg-orange-500/10 hover:text-[#f97316] transition-all duration-300 text-stone-200 tracking-wider flex items-center justify-between cursor-pointer"
          >
            <span className="uppercase">HOW TO PLAY</span>
            <BookOpen className="w-4 h-4 opacity-0 group-hover:opacity-100 text-[#f97316] transition-all duration-300" />
          </button>

        </div>

        {/* Culture short quote */}
        <div className="mt-12 hidden md:block border-t border-zinc-900/60 pt-6">
          <p className="text-[11px] text-stone-500 font-sans leading-relaxed">
            ร่วมสัมผัสศิลปวัฒนธรรมอันน่าตื่นตาตื่นใจของอำเภอด่านซ้าย จังหวัดเลย ผ่านวิญญาณแห่งผีตาโขนผู้รื่นเริงและกล้าหาญ
          </p>
        </div>
      </div>

      {/* RIGHT DISPLAY PANEL: Art showcase with dynamic visuals, controls, and active particles */}
      <div className="flex-1 flex flex-col justify-between p-8 relative min-h-[300px] md:min-h-screen">
        
        {/* Top Control Bar: Mute and settings */}
        <div className="w-full flex justify-end items-center z-10">
          <button
            id="btn-toggle-sound"
            onClick={handleToggleMute}
            onMouseEnter={playHoverSfx}
            className="p-3.5 rounded-full bg-zinc-900/60 border border-zinc-850 hover:border-[#f97316]/50 hover:bg-zinc-800/80 text-zinc-400 hover:text-white transition-all cursor-pointer backdrop-blur-xs"
            title={isMuted ? 'เปิดเสียง' : 'ปิดเสียง'}
          >
            {isMuted ? <VolumeX className="w-4.5 h-4.5" /> : <Volume2 className="w-4.5 h-4.5 text-[#f97316] animate-pulse" />}
          </button>
        </div>

        {/* Middle Stage: Majestic glowing graphic of the Phi Ta Khon Mask */}
        <div className="flex-grow flex flex-col items-center justify-center relative z-10">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1 }}
            className="relative flex flex-col items-center"
          >
            {/* Ambient Aura circles behind */}
            <div className="absolute w-[240px] h-[240px] bg-[#f97316]/10 rounded-full blur-3xl animate-pulse" />
            
            {/* stylized representation of mask in line art / emojis */}
            <div className="text-[100px] sm:text-[130px] filter drop-shadow-[0_10px_30px_rgba(249,115,22,0.4)] animate-bounce-slow">
              👺
            </div>

            <p className="text-stone-400 text-xs font-sans mt-6 max-w-sm text-center leading-relaxed bg-black/40 border border-zinc-900/60 py-2 px-4 rounded-full backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5 inline mr-1 text-[#f97316] animate-pulse" />
              <span>ใช้อาวุธหน้ากากมนตราเพื่อขจัดพายุหมอกร้าย</span>
            </p>
          </motion.div>
        </div>

        {/* Decorative giant watermark number representing the screen */}
        <div className="absolute bottom-[-30px] right-5 sm:right-10 text-[160px] sm:text-[230px] font-extrabold text-white/[0.03] select-none pointer-events-none uppercase font-mono tracking-tighter">
          01
        </div>

        {/* STATUS BAR: Matching style of theme */}
        <div className="text-[10px] sm:text-[11px] text-stone-500 tracking-[0.15em] font-mono uppercase text-center md:text-left z-10 mt-4 md:mt-0">
          VERSION 1.0.4 - ALPHA BUILD // PHI TA KHON PROJECT
        </div>
      </div>

    </div>
  );
}

