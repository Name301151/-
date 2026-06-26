import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, RotateCcw, Keyboard, Check, ShieldAlert, ArrowLeftRight, Sparkles } from 'lucide-react';
import { KeyBindings, GameState } from '../types';
import { audio } from '../utils/audio';

interface OptionsScreenProps {
  setGameState: (state: GameState) => void;
  keyBindings: KeyBindings;
  setKeyBindings: React.Dispatch<React.SetStateAction<KeyBindings>>;
}

export default function OptionsScreen({ setGameState, keyBindings, setKeyBindings }: OptionsScreenProps) {
  const [activeBinding, setActiveBinding] = useState<keyof KeyBindings | null>(null);
  const [showSavedToast, setShowSavedToast] = useState(false);

  useEffect(() => {
    // Escape key can cancel binding, or we can just bind whatever they press.
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!activeBinding) return;

      e.preventDefault();
      
      // Prevent binding escape directly unless they really want to, or use it to cancel
      if (e.key === 'Escape') {
        setActiveBinding(null);
        audio.playSelect();
        return;
      }

      // Record the new key
      const newKey = e.key;

      setKeyBindings((prev) => {
        const updated = { ...prev, [activeBinding]: newKey };
        // Save to local storage for persistence
        localStorage.setItem('dansai_keybindings', JSON.stringify(updated));
        return updated;
      });

      setActiveBinding(null);
      audio.playSelect();
      setShowSavedToast(true);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeBinding, setKeyBindings]);

  useEffect(() => {
    if (showSavedToast) {
      const timer = setTimeout(() => {
        setShowSavedToast(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showSavedToast]);

  const handleReset = () => {
    audio.playSelect();
    const defaults: KeyBindings = {
      moveLeft: 'ArrowLeft',
      moveRight: 'ArrowRight',
      jump: ' ',
      attack: 'f',
      dash: 'Shift',
    };
    setKeyBindings(defaults);
    localStorage.setItem('dansai_keybindings', JSON.stringify(defaults));
    setShowSavedToast(true);
  };

  const formatKeyName = (key: string) => {
    if (key === ' ') return 'SPACE (ปุ่มสเปซบาร์)';
    if (key === 'ArrowLeft') return 'LEFT ARROW (ลูกศรซ้าย)';
    if (key === 'ArrowRight') return 'RIGHT ARROW (ลูกศรขวา)';
    if (key === 'ArrowUp') return 'UP ARROW (ลูกศรขึ้น)';
    if (key === 'ArrowDown') return 'DOWN ARROW (ลูกศรลง)';
    if (key === 'Shift') return 'SHIFT';
    if (key === 'Control') return 'CTRL';
    if (key === 'Alt') return 'ALT';
    if (key === 'Enter') return 'ENTER';
    if (key === 'a' || key === 'A') return 'A';
    if (key === 'd' || key === 'D') return 'D';
    if (key === 'w' || key === 'W') return 'W';
    if (key === 's' || key === 'S') return 'S';
    if (key === 'f' || key === 'F') return 'F';
    return key.toUpperCase();
  };

  const bindingOptions: { id: keyof KeyBindings; label: string; description: string }[] = [
    {
      id: 'moveLeft',
      label: 'เดินซ้าย (Move Left)',
      description: 'บังคับตัวละครขยับไปทางซ้ายมือ',
    },
    {
      id: 'moveRight',
      label: 'เดินขวา (Move Right)',
      description: 'บังคับตัวละครขยับไปทางขวามือ',
    },
    {
      id: 'jump',
      label: 'กระโดด (Jump)',
      description: 'กระโดดหลบหลีกหนาม และปีนป่ายสิ่งกีดขวาง',
    },
    {
      id: 'attack',
      label: 'ขว้างหน้ากาก (Purify Mask)',
      description: 'ขว้างหน้ากากพลังบุญเพื่อช่วยวิญญาณป่วนให้ไปสู่สุคติ',
    },
    {
      id: 'dash',
      label: 'พุ่งตัวตัวปลิว (Dash)',
      description: 'เคลื่อนที่อย่างรวดเร็วชั่วขณะเพื่อหลบการโจมตี',
    },
  ];

  const handleBack = () => {
    audio.playSelect();
    setGameState('MENU');
  };

  return (
    <div className="relative min-h-screen bg-[#000000] flex flex-col items-center justify-between p-6 overflow-hidden select-none text-white font-sans">
      
      {/* Background radial gradient from theme */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#1a1a1a_0%,#000000_100%)]" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-600/5 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/5 rounded-full blur-[100px]" />
      </div>

      {/* Header Panel */}
      <div className="w-full max-w-3xl flex justify-between items-center z-10 mt-2">
        <button
          id="btn-back-menu"
          onClick={handleBack}
          onMouseEnter={() => audio.playHover()}
          className="flex items-center space-x-2 bg-zinc-950/80 border border-zinc-900 hover:border-[#f97316]/60 px-4 py-2.5 rounded-xl text-stone-300 hover:text-white transition-all cursor-pointer text-sm font-sans"
        >
          <ArrowLeft className="w-4 h-4 text-[#f97316]" />
          <span>BACK TO MENU</span>
        </button>

        <h2 
          className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#f97316]"
          style={{ fontFamily: "'Kanit', sans-serif" }}
        >
          ตั้งค่าการควบคุม
        </h2>

        <button
          id="btn-reset-keys"
          onClick={handleReset}
          onMouseEnter={() => audio.playHover()}
          className="flex items-center space-x-2 bg-zinc-950/80 border border-zinc-900 hover:border-amber-500/50 px-4 py-2.5 rounded-xl text-stone-300 hover:text-amber-500 transition-all cursor-pointer text-sm font-sans"
          title="คืนค่าการควบคุมเริ่มต้น"
        >
          <RotateCcw className="w-4 h-4 text-amber-500" />
          <span className="hidden sm:inline">RESET</span>
        </button>
      </div>

      {/* Main Form Settings Card */}
      <div className="w-full max-w-2xl bg-zinc-950/90 border border-[#f97316]/20 rounded-2xl p-6 sm:p-8 my-6 z-10 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative">
        <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
          <Keyboard className="w-44 h-44 text-[#f97316]" />
        </div>

        <div className="flex items-center space-x-3 mb-6 border-b border-zinc-900 pb-4">
          <div className="p-2 rounded-lg bg-orange-950/40 border border-[#f97316]/30">
            <Keyboard className="w-5 h-5 text-[#f97316]" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-stone-100 font-sans uppercase tracking-wide">ปรับเปลี่ยนปุ่มบังคับตัวละคร</h3>
            <p className="text-xs text-stone-400 mt-0.5">คลิกที่แถบด้านล่าง แล้วกดปุ่มที่ต้องการเปลี่ยนบนแป้นพิมพ์</p>
          </div>
        </div>

        {/* Bindings List */}
        <div className="space-y-3.5">
          {bindingOptions.map((option) => {
            const isCurrentActive = activeBinding === option.id;
            const keyValue = keyBindings[option.id];

            return (
              <div
                key={option.id}
                className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl border transition-all ${
                  isCurrentActive
                    ? 'bg-orange-950/15 border-[#f97316] shadow-[0_0_20px_rgba(249,115,22,0.15)]'
                    : 'bg-zinc-950/40 border-zinc-900 hover:bg-zinc-900/40 hover:border-zinc-800'
                }`}
              >
                <div className="flex-1 pr-4 mb-3 sm:mb-0 border-l-2 border-transparent hover:border-zinc-800 transition-all pl-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-stone-200 text-sm sm:text-base">{option.label}</span>
                  </div>
                  <p className="text-xs text-stone-400 mt-1">{option.description}</p>
                </div>

                <button
                  id={`btn-bind-${option.id}`}
                  onClick={() => {
                    audio.playSelect();
                    setActiveBinding(option.id);
                  }}
                  className={`w-full sm:w-52 py-2.5 px-4 rounded-xl font-mono text-xs font-semibold transition-all flex items-center justify-center space-x-2 cursor-pointer ${
                    isCurrentActive
                      ? 'bg-[#f97316] text-black border border-orange-400 font-bold animate-pulse'
                      : 'bg-zinc-900 hover:bg-zinc-850 text-zinc-100 border border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  {isCurrentActive ? (
                    <span className="font-sans text-stone-950 font-bold">รอป้อนปุ่ม...</span>
                  ) : (
                    <>
                      <span className="text-[#f97316] text-xs font-sans mr-1">[ {option.id === 'jump' ? 'SPACE' : option.id.toUpperCase()} ]</span>
                      <span className="tracking-wide text-xs">{formatKeyName(keyValue)}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Control Tips Banner */}
        <div className="mt-6 p-4 rounded-xl bg-orange-500/5 border border-orange-500/10 flex items-start space-x-3">
          <ArrowLeftRight className="w-5 h-5 text-[#f97316] shrink-0 mt-0.5" />
          <p className="text-xs text-orange-200/70 leading-relaxed font-sans">
            <strong>คำแนะนำในการตั้งค่า:</strong> เลือกปุ่มที่เหมาะสมกับการตอบสนองของท่าน หากมีปัญหาเกี่ยวกับการขยับตัวละคร สามารถเลือกปุ่ม <code className="font-mono bg-zinc-900 px-1.5 py-0.5 rounded text-white text-[10px]">A</code> / <code className="font-mono bg-zinc-900 px-1.5 py-0.5 rounded text-white text-[10px]">D</code> หรือ ลูกศร ได้อย่างอิสระ
          </p>
        </div>
      </div>

      {/* Save Success Toast */}
      <AnimatePresence>
        {showSavedToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="absolute bottom-20 z-50 bg-[#f97316] text-black font-bold font-sans py-3 px-6 rounded-full flex items-center space-x-2 shadow-2xl border border-orange-400"
          >
            <Check className="w-5 h-5 stroke-[3px]" />
            <span>บันทึกเรียบร้อย! (SAVED)</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Visual Keyboard Hint Map */}
      <div className="w-full max-w-xl text-center z-10 text-stone-500 text-xs py-3 bg-zinc-950/20 rounded-xl border border-zinc-900/50 p-3 flex flex-col items-center justify-center">
        <span className="text-stone-400 font-bold mb-2 font-sans tracking-wide">ผังปุ่มควบคุมดั้งเดิม (CLASSIC LAYOUT)</span>
        <div className="flex flex-wrap gap-2 text-stone-400 font-mono text-[10px] justify-center">
          <div className="bg-zinc-900 border border-zinc-800/80 px-2.5 py-1 rounded">← เดินซ้าย</div>
          <div className="bg-zinc-900 border border-zinc-800/80 px-2.5 py-1 rounded">→ เดินขวา</div>
          <div className="bg-zinc-900 border border-zinc-800/80 px-2.5 py-1 rounded">SPACEBAR กระโดด</div>
          <div className="bg-zinc-900 border border-zinc-800/80 px-2.5 py-1 rounded">F ขว้างหน้ากาก</div>
          <div className="bg-zinc-900 border border-zinc-800/80 px-2.5 py-1 rounded">SHIFT พุ่งตัว</div>
        </div>
      </div>

    </div>
  );
}
