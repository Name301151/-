import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Sparkles, Award, Shield, Compass, BookOpen, Flame } from 'lucide-react';
import { GameState, KeyBindings } from '../types';
import { audio } from '../utils/audio';

interface LoreScreenProps {
  setGameState: (state: GameState) => void;
  keyBindings: KeyBindings;
}

export default function LoreScreen({ setGameState, keyBindings }: LoreScreenProps) {
  const handleBack = () => {
    audio.playSelect();
    setGameState('MENU');
  };

  const formatKeyName = (key: string) => {
    if (key === ' ') return 'SPACEBAR (ปุ่มสเปซบาร์)';
    if (key === 'ArrowLeft') return 'LEFT ARROW (ลูกศรซ้าย)';
    if (key === 'ArrowRight') return 'RIGHT ARROW (ลูกศรขวา)';
    if (key === 'ArrowUp') return 'UP ARROW (ลูกศรขึ้น)';
    if (key === 'ArrowDown') return 'DOWN ARROW (ลูกศรลง)';
    return key.toUpperCase();
  };

  return (
    <div className="relative min-h-screen bg-[#000000] flex flex-col items-center justify-between p-6 overflow-y-auto select-none text-white font-sans">
      
      {/* Background ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,#1a1a1a_0%,#000000_100%)]" />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-orange-600/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/3 left-1/4 w-80 h-80 bg-amber-500/5 rounded-full blur-[100px] animate-pulse" />
      </div>

      {/* Header Bar */}
      <div className="w-full max-w-4xl flex justify-between items-center z-10 mt-2">
        <button
          id="btn-back-menu-lore"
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
          วิธีเล่น & ตำนานด่านซ้าย
        </h2>

        <div className="w-24 sm:w-32" /> {/* Balancing placeholder */}
      </div>

      {/* Content Container */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 gap-6 my-6 z-10 overflow-y-visible">
        
        {/* Left Column: Lore (7 cols) */}
        <div className="md:col-span-7 space-y-6">
          
          {/* History Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-zinc-950/90 border border-[#f97316]/15 p-6 rounded-2xl relative overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.6)]"
          >
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <BookOpen className="w-32 h-32 text-[#f97316]" />
            </div>

            <h3 className="text-xl font-bold text-[#f97316] flex items-center space-x-2 mb-3 font-sans">
              <Flame className="w-5 h-5 text-red-500 animate-pulse" />
              <span>ประเพณีผีตาโขน (Phi Ta Khon Festival)</span>
            </h3>
            
            <p className="text-sm text-stone-300 leading-relaxed font-sans space-y-2">
              <span><strong>ประเพณีผีตาโขน</strong> เป็นเทศกาลพื้นบ้านอันเป็นเอกลักษณ์สูงสุดของ <strong>อำเภอด่านซ้าย จังหวัดเลย</strong> โดยจัดขึ้นเป็นส่วนหนึ่งของงานบุญหลวง (บุญผะเหวดและบุญบั้งไฟ)</span>
              <br /><br />
              <span>หน้ากากผีตาโขนทำมาจาก <strong>หวดนึ่งข้าวเหนียว</strong> และทางมะพร้าว นำมาเขียนลวดลายลงสีสันสดใสชดช้อยสวยงาม เพื่อให้ผู้เล่นสวมใส่เต้นรำหยอกล้อผู้คนตามท้องถนนอย่างสนุกสนาน พร้อมสั่นกระดิ่งผูกเอวที่เรียกว่า <strong>"หมากกะแหล่ง"</strong> เกิดเป็นเสียงดนตรีนำพาความอบอุ่นและสิริมงคลสู่ท้องถิ่น</span>
            </p>
          </motion.div>

          {/* Game Lore Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="bg-zinc-950/90 border border-[#f97316]/15 p-6 rounded-2xl relative overflow-hidden shadow-[0_20px_40px_rgba(0,0,0,0.6)]"
          >
            <h3 className="text-xl font-bold text-amber-500 flex items-center space-x-2 mb-3 font-sans">
              <Compass className="w-5 h-5 text-[#f97316]" />
              <span>เนื้อเรื่องในเกม "Dan Sai Adventure"</span>
            </h3>
            
            <p className="text-sm text-stone-300 leading-relaxed font-sans">
              ในค่ำคืนวันเพ็ญแห่งพิธีเปิดเทศกาลบุญหลวง เกิดพายุหมอกแห่งความลึกลับครอบงำด่านซ้าย ทำให้ดวงวิญญาณแห่งป่าเขา (ผีป่าแสนซน) ตื่นขึ้นมาหยอกล้อชาวบ้านจนปั่นป่วนไปหมด! 
              <br /><br />
              คุณจะได้รับบทเป็นผู้สวมบทบาท <strong>"ผีตาโขนผู้พิทักษ์"</strong> ออกวิ่งฝ่าคืนเดือนมืด เพื่อนำระฆังมงคล <strong>"หมากกะแหล่ง"</strong> กลับคืนสู่หอพระ และใช้อำนาจมนตราขว้างหน้ากากจำลองพลังแห่งความอบอุ่นสะกดจิตวิญญาณปั่นป่วนเหล่านี้ให้เข้าสู่ความสงบเรียบร้อย เพื่อให้งานประเพณีกลับมาสวยงามสงบร่มเย็นอีกครั้ง!
            </p>
          </motion.div>
        </div>

        {/* Right Column: Gameplay Rules & Active Keybindings (5 cols) */}
        <div className="md:col-span-5 space-y-6">
          
          {/* Active Keybindings Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-zinc-950/90 border border-[#f97316]/20 p-6 rounded-2xl relative shadow-xl"
          >
            <h3 className="text-lg font-bold text-amber-400 flex items-center space-x-2 mb-4 font-sans">
              <Shield className="w-5 h-5 text-[#f97316]" />
              <span>ปุ่มควบคุมของคุณขณะนี้</span>
            </h3>

            <div className="space-y-3 font-sans text-xs">
              <div className="flex justify-between items-center border-b border-zinc-900/50 pb-2">
                <span className="text-stone-400">เดินซ้าย:</span>
                <span className="font-mono bg-zinc-900/60 px-2.5 py-1 rounded text-[#f97316] border border-zinc-800/80 font-bold">
                  {formatKeyName(keyBindings.moveLeft)}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-zinc-900/50 pb-2">
                <span className="text-stone-400">เดินขวา:</span>
                <span className="font-mono bg-zinc-900/60 px-2.5 py-1 rounded text-[#f97316] border border-zinc-800/80 font-bold">
                  {formatKeyName(keyBindings.moveRight)}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-zinc-900/50 pb-2">
                <span className="text-stone-400">กระโดด:</span>
                <span className="font-mono bg-zinc-900/60 px-2.5 py-1 rounded text-[#f97316] border border-zinc-800/80 font-bold">
                  {formatKeyName(keyBindings.jump)}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-zinc-900/50 pb-2">
                <span className="text-stone-400">ขว้างหน้ากาก:</span>
                <span className="font-mono bg-zinc-900/60 px-2.5 py-1 rounded text-[#f97316] border border-zinc-800/80 font-bold">
                  {formatKeyName(keyBindings.attack)}
                </span>
              </div>
              <div className="flex justify-between items-center pb-1">
                <span className="text-stone-400">พุ่งตัว (Dash):</span>
                <span className="font-mono bg-zinc-900/60 px-2.5 py-1 rounded text-[#f97316] border border-zinc-800/80 font-bold">
                  {formatKeyName(keyBindings.dash)}
                </span>
              </div>
            </div>

            <p className="text-[10px] text-stone-500 mt-4 text-center">
              *สามารถเข้าไปเปลี่ยนปุ่มควบคุมได้ที่เมนู <strong>Options</strong> ในหน้าแรก
            </p>
          </motion.div>

          {/* Items & Objectives Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="bg-zinc-950/90 border border-zinc-900 p-6 rounded-2xl relative shadow-xl"
          >
            <h3 className="text-lg font-bold text-white flex items-center space-x-2 mb-4 font-sans">
              <Award className="w-5 h-5 text-[#f97316] animate-pulse" />
              <span>ไอเทมที่ต้องรวบรวม</span>
            </h3>

            <div className="space-y-4 font-sans text-xs">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center font-mono text-xl text-amber-400 shrink-0 shadow-[0_0_8px_rgba(245,158,11,0.1)] font-bold">
                  🔔
                </div>
                <div>
                  <h4 className="font-semibold text-amber-300">กระดิ่งหมากกะแหล่ง</h4>
                  <p className="text-[11px] text-stone-400">เก็บเพื่อสะสมคะแนนวิถีด่านซ้ายและรับพรชัยมงคล (+10 คะแนน)</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center font-mono text-xl text-red-500 shrink-0 shadow-[0_0_8px_rgba(239,68,68,0.1)] font-bold">
                  ❤️
                </div>
                <div>
                  <h4 className="font-semibold text-red-300">หัวใจเครื่องราง</h4>
                  <p className="text-[11px] text-stone-400">เก็บเพื่อฟื้นฟูพลังชีวิตผีตาโขนให้แข็งแกร่งดังเดิม (+1 พลังชีวิต)</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center font-mono text-xl text-purple-400 shrink-0 shadow-[0_0_8px_rgba(168,85,247,0.1)] font-bold">
                  🍙
                </div>
                <div>
                  <h4 className="font-semibold text-purple-300">กระติบข้าวเหนียว</h4>
                  <p className="text-[11px] text-stone-400">เสบียงข้าวเหนียวชั้นเลิศ มอบสปีดพลังพุ่งพวยพุ่งตัวสุดแรง (+15 คะแนน)</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Play/Start Promo Badge */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="w-full max-w-4xl text-center z-10 py-4 bg-gradient-to-r from-orange-950/10 via-[#f97316]/10 to-orange-950/10 border-t border-b border-[#f97316]/10 my-2"
      >
        <p className="text-orange-200 text-sm font-sans flex items-center justify-center space-x-2">
          <Sparkles className="w-4.5 h-4.5 text-[#f97316] animate-pulse" />
          <span>พร้อมแล้วหรือยัง? ร่วมกันขจัดพายุหมอกและนำพาสิริมงคลคืนสู่งานบุญด่านซ้ายเลย!</span>
        </p>
      </motion.div>

      {/* Footer credits */}
      <div className="w-full max-w-xl text-center z-10 text-stone-500 text-[11px] py-1">
        <p className="font-sans">แอปพลิเคชันนี้ส่งเสริมเพื่อการอนุรักษ์ประเพณีวัฒนธรรมอันล้ำค่าของไทย</p>
      </div>

    </div>
  );
}
