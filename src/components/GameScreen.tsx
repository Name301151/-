import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, RotateCcw, Home, Volume2, VolumeX, Shield, Play, Award, Sparkles, Navigation, Info } from 'lucide-react';
import { KeyBindings, GameState } from '../types';
import { audio } from '../utils/audio';
import * as THREE from 'three';

// RPG Dialogue Data for Ending Screen
const endingDialogue = [
  {
    speaker: 'npc',
    name: 'ผู้อาวุโสด่านซ้าย',
    text: 'โฮ่ โฮ่! ในที่สุดหมอกโลหิตก็สลายตัวไปจนสิ้น... เจ้าทำสำเร็จแล้ว วีรบุรุษผีตาโขนผู้กล้าหาญ!',
  },
  {
    speaker: 'player',
    name: 'ผู้กล้าผีตาโขน (คุณ)',
    text: 'ข้าเพียงแต่ทำตามหน้าที่เพื่อปกป้องพระธาตุศรีสองรักอันศักดิ์สิทธิ์ และนำความร่มเย็นกลับคืนสู่ดินแดนด่านซ้ายเท่านั้นครับ!',
  },
  {
    speaker: 'npc',
    name: 'ผู้อาวุโสด่านซ้าย',
    text: 'การร่ายรำสร้างมหาเวทชำระล้างวิญญาณและเสียงกระดิ่ง "หมากกะแหล่ง" ของเจ้านั้น ช่างเปี่ยมด้วยพลังศรัทธายิ่งนัก!',
  },
  {
    speaker: 'player',
    name: 'ผู้กล้าผีตาโขน (คุณ)',
    text: 'ข้าสัมผัสได้ถึงพลังคุ้มครองจากวิญญาณบรรพบุรุษ และแรงใจของชาวด่านซ้ายทุกคนคอยค้ำจุนตลอดเวลาขอรับ',
  },
  {
    speaker: 'npc',
    name: 'ผู้อาวุโสด่านซ้าย',
    text: 'ราชันวิญญาณป่าผู้ดุร้าย บัดนี้ได้รับการปลดปล่อยให้เข้าสู่ห้วงมิติมรกตอันสงบสุขแล้ว ต้องขอบคุณจิตวิญญาณนักสู้ของเจ้าจริงๆ!',
  },
  {
    speaker: 'player',
    name: 'ผู้กล้าผีตาโขน (คุณ)',
    text: 'ลูกไฟโลกันตร์ที่ตกลงมานั้นร้อนแรงนัก แต่ด้วยความพริ้วไหวและการเต้นรำหลบหลีก ทำให้ข้าฝ่าฟันมันมาได้ปลอดภัยครับ',
  },
  {
    speaker: 'npc',
    name: 'ผู้อาวุโสด่านซ้าย',
    text: 'เจ้าคือผู้สืบทอดจิตวิญญาณประเพณีบุญหลวงที่ยิ่งใหญ่ที่สุด! ทุกคนในหมู่บ้านด่านซ้ายพร้อมแล้วที่จะต้อนรับและสรรเสริญชัยชนะของเจ้า!',
  },
  {
    speaker: 'player',
    name: 'ผู้กล้าผีตาโขน (คุณ)',
    text: 'ขอบพระคุณท่านผู้อาวุโสยิ่งนัก! มาร่วมส่งต่อความร่มเย็นและรักษาตำนานผีตาโขนนี้ให้สืบสานคู่แผ่นดินด่านซ้ายสืบไปเถอะครับ!',
  }
];

// Helper Animated Sprite for NPC
const EndingNpcSprite = ({ isWalking }: { isWalking: boolean }) => {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((f) => (f + 1) % 4);
    }, isWalking ? 150 : 250);
    return () => clearInterval(timer);
  }, [isWalking]);

  const col = frame % 2;
  const row = Math.floor(frame / 2);

  return (
    <div 
      className="w-32 h-32 relative select-none"
      style={{
        backgroundImage: `url('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/npc1_pdraha.png')`,
        backgroundSize: '200% 200%',
        backgroundPosition: `${col * 100}% ${row * 100}%`,
        imageRendering: 'pixelated',
      }}
    />
  );
};

// Helper Animated Sprite for Player
const EndingPlayerSprite = () => {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((f) => (f + 1) % 4);
    }, 200);
    return () => clearInterval(timer);
  }, []);

  const col = frame % 4;
  const row = 0; // First row for idling/talking

  return (
    <div 
      className="w-32 h-32 relative select-none scale-x-[-1]"
      style={{
        backgroundImage: `url('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/player_mask_fmn9yv.png')`,
        backgroundSize: '400% 400%',
        backgroundPosition: `${col * 33.33}% ${row * 33.33}%`,
        imageRendering: 'pixelated',
      }}
    />
  );
};

interface GameScreenProps {
  setGameState: (state: GameState) => void;
  keyBindings: KeyBindings;
  isMuted: boolean;
  setIsMuted: (muted: boolean) => void;
}

// Interface for 3D Game entities
interface Spirit3D {
  mesh: THREE.Group;
  planeMesh: THREE.Mesh;
  texture: THREE.Texture;
  material: THREE.MeshBasicMaterial;
  x: number;
  z: number;
  vy: number;
  angle: number;
  speed: number;
  health: number;
  maxHealth: number;
  pulseTime: number;
  type: 'spirit' | 'golden_spirit';
  currentFrame: number;
  animTimer: number;
  flashTimer: number; // for red/white hit flashing
  attackFlashTimer: number; // for red attacking flash
  knockbackX: number;
  knockbackZ: number;
  knockbackDuration: number;
  state: 'idle' | 'walk' | 'knockback' | 'flyout';
}

interface Grass3D {
  mesh: THREE.Mesh;
  x: number;
  z: number;
  baseScaleY: number;
  currentScaleY: number;
  isSteppedOn: boolean;
}

interface Item3D {
  mesh: THREE.Group;
  x: number;
  z: number;
  y: number;
  targetY: number;
  type: 'bell' | 'rice' | 'heart' | 'mask';
  collected: boolean;
  pulseOffset: number;
  isFalling?: boolean;
}

interface Projectile3D {
  mesh: THREE.Mesh;
  x: number;
  z: number;
  vx: number;
  vz: number;
  life: number;
}

interface Particle3D {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export default function GameScreen({ setGameState, keyBindings, isMuted, setIsMuted }: GameScreenProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // React State for HUD
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(5);
  const maxHealth = 5;
  const [bellsCollected, setBellsCollected] = useState(0);
  const totalBellsToWin = 10;
  const [isPaused, setIsPaused] = useState(false);
  const [activeScreen, setActiveScreen] = useState<'PLAY' | 'GAMEOVER' | 'VICTORY' | 'ENDING'>('PLAY');
  const [showTutorial, setShowTutorial] = useState(true);

  // RPG Ending states
  const [endingState, setEndingState] = useState<'dialogue' | 'stats'>('dialogue');
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [isNpcWalking, setIsNpcWalking] = useState(true);

  // Boss states for HUD representation
  const [bossHP, setBossHP] = useState(12);
  const [bossMaxHP, setBossMaxHP] = useState(12);
  const [bossActive, setBossActive] = useState(false);

  // Floating text feedback (e.g. "+10 Bell", "Purified!")
  const [floatingTexts, setFloatingTexts] = useState<{ id: number; x: number; y: number; text: string; color: string }[]>([]);
  const floatingTextsId = useRef(0);

  // Spawn floating texts at viewport coordinates based on 3D coordinates
  const spawnFloatingText = (text: string, color: string) => {
    const id = floatingTextsId.current++;
    // Place near center HUD
    setFloatingTexts((prev) => [...prev, { id, x: window.innerWidth / 2 + (Math.random() - 0.5) * 100, y: window.innerHeight / 2 - 50, text, color }]);
    setTimeout(() => {
      setFloatingTexts((prev) => prev.filter((t) => t.id !== id));
    }, 1500);
  };

  // Sound Control Toggle
  const handleToggleMute = () => {
    const muted = audio.toggleMute();
    setIsMuted(muted);
    audio.playSelect();
    if (!muted) {
      audio.startBGM();
    }
  };

  useEffect(() => {
    if (!isMuted) {
      audio.startBGM();
    }
    return () => {
      audio.stopBGM();
    };
  }, [isMuted]);

  // Keyboard controls status tracking
  const keys = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    jump: false,
    attack: false,
    dance: false,
  });

  // Track player coordinates and game metrics via refs for maximum performance (60fps lock)
  const gameStats = useRef({
    score: 0,
    health: 5,
    bells: 0,
    playerX: 0,
    playerZ: 0,
    playerY: 0.9,
    playerVY: 0,
    isGrounded: true,
    facingRight: true,
    state: 'idle' as 'idle' | 'walk' | 'attack' | 'dance',
    currentFrame: 0,
    animationTimer: 0,
    attackCooldown: 0,
    danceCooldown: 0,
    invulnerableTimer: 0,
    skillsActiveTimer: 0,
    purifiedCount: 0,
    bossSpawned: false,
    bossDefeated: false,
    portalSpawned: false,
  });

  // Keep React states in sync with high-frequency updates
  const syncReactStates = (bossObj?: any) => {
    setScore(gameStats.current.score);
    setHealth(gameStats.current.health);
    setBellsCollected(gameStats.current.bells);
    if (bossObj && bossObj.state !== 'dead') {
      setBossActive(true);
      setBossHP(bossObj.health);
      setBossMaxHP(bossObj.maxHealth);
    } else {
      setBossActive(false);
    }
  };

  // Keyboard Event Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeScreen === 'PLAY') {
        setIsPaused((p) => !p);
        audio.playSelect();
        return;
      }
      if (activeScreen !== 'PLAY' || isPaused) return;
      const key = e.key.toLowerCase();

      // Forward (W or ArrowUp)
      if (key === 'w' || e.key === 'ArrowUp') {
        keys.current.forward = true;
      }
      // Backward (S or ArrowDown)
      if (key === 's' || e.key === 'ArrowDown') {
        keys.current.backward = true;
      }
      // Left (A or ArrowLeft or custom)
      if (key === 'a' || e.key === 'ArrowLeft' || e.key === keyBindings.moveLeft) {
        keys.current.left = true;
      }
      // Right (D or ArrowRight or custom)
      if (key === 'd' || e.key === 'ArrowRight' || e.key === keyBindings.moveRight) {
        keys.current.right = true;
      }
      // Jump (Space)
      if (e.key === ' ' || e.key === keyBindings.jump) {
        keys.current.jump = true;
      }
      // Attack (P)
      if (key === 'p' || e.key === keyBindings.attack) {
        keys.current.attack = true;
      }
      // Dance (O)
      if (key === 'o') {
        keys.current.dance = true;
      }

      // Hide tutorial once player starts moving or taking action
      if (showTutorial && ['w', 'a', 's', 'd', ' ', 'p', 'o', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        setShowTutorial(false);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      if (key === 'w' || e.key === 'ArrowUp') keys.current.forward = false;
      if (key === 's' || e.key === 'ArrowDown') keys.current.backward = false;
      if (key === 'a' || e.key === 'ArrowLeft' || e.key === keyBindings.moveLeft) keys.current.left = false;
      if (key === 'd' || e.key === 'ArrowRight' || e.key === keyBindings.moveRight) keys.current.right = false;
      if (e.key === ' ' || e.key === keyBindings.jump) keys.current.jump = false;
      if (key === 'p' || e.key === keyBindings.attack) keys.current.attack = false;
      if (key === 'o') keys.current.dance = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [activeScreen, isPaused, keyBindings, showTutorial]);

  // Main 3D Engine Setup
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // 1. Initial WebGL Renderer
    const width = canvas.clientWidth || 800;
    const height = canvas.clientHeight || 450;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 2. Create Scene & Mystical dark fog
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050409);
    scene.fog = new THREE.FogExp2(0x050409, 0.038);

    // 3. Create Isometric Camera looking down at an angle
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 1000);
    camera.position.set(0, 8, 12);

    // 4. Lights Configuration
    const ambientLight = new THREE.AmbientLight(0x1e153d, 1.8);
    scene.add(ambientLight);

    const moonlight = new THREE.DirectionalLight(0xa5b4fc, 2.5);
    moonlight.position.set(10, 25, 10);
    moonlight.castShadow = true;
    moonlight.shadow.mapSize.width = 1024;
    moonlight.shadow.mapSize.height = 1024;
    moonlight.shadow.camera.near = 0.5;
    moonlight.shadow.camera.far = 40;
    const d = 25;
    moonlight.shadow.camera.left = -d;
    moonlight.shadow.camera.right = d;
    moonlight.shadow.camera.top = d;
    moonlight.shadow.camera.bottom = -d;
    scene.add(moonlight);

    // Golden point light surrounding the player later
    const playerGlowLight = new THREE.PointLight(0xf97316, 2.0, 8);
    playerGlowLight.castShadow = false;
    scene.add(playerGlowLight);

    // 5. Texture Loading
    const textureLoader = new THREE.TextureLoader();

    // Ground Plane with Repeating Tiled Texture
    const groundTex = textureLoader.load('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/ground_d1kjrx.png', (tex) => {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(24, 24); // Tiling เล็กหน่อย
      tex.needsUpdate = true;
    });

    const groundGeo = new THREE.PlaneGeometry(50, 50);
    const groundMat = new THREE.MeshStandardMaterial({
      map: groundTex,
      roughness: 0.9,
      metalness: 0.1,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Borders/Walls so player stays on the 50x50 plane
    const planeBound = 24.2;

    // Load Sprite sheet texture
    const playerTex = textureLoader.load('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/player_mask_fmn9yv.png', (tex) => {
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(0.25, 0.25);
      tex.minFilter = THREE.NearestFilter;
      tex.magFilter = THREE.NearestFilter;
      tex.needsUpdate = true;
    });

    // Load Enemy Sprite sheet texture
    const baseEnemyTex = textureLoader.load('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439979/enemy_mp1zhh.png', (tex) => {
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(0.25, 0.5); // 4 columns, 2 rows
      tex.minFilter = THREE.NearestFilter;
      tex.magFilter = THREE.NearestFilter;
      tex.needsUpdate = true;
    });

    // Load Grass texture
    const grassTex = textureLoader.load('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/grass_2_kjkske.png', (tex) => {
      tex.minFilter = THREE.NearestFilter;
      tex.magFilter = THREE.NearestFilter;
      tex.needsUpdate = true;
    });

    // Load Red Mask item texture
    const itemMaskTex = textureLoader.load('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/item_a371ol.png', (tex) => {
      tex.minFilter = THREE.NearestFilter;
      tex.magFilter = THREE.NearestFilter;
      tex.needsUpdate = true;
    });

    // Load Boss Sprite sheet texture (2 frames, 2 rows)
    const bossTex = textureLoader.load('https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/boss_pblkge.png', (tex) => {
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.repeat.set(0.5, 0.5); // 2 columns, 2 rows
      tex.minFilter = THREE.NearestFilter;
      tex.magFilter = THREE.NearestFilter;
      tex.needsUpdate = true;
    });

    // 6. Character 3D Mesh (using billboard PlaneGeometry)
    const playerGeo = new THREE.PlaneGeometry(1.8, 1.8);
    const playerMat = new THREE.MeshBasicMaterial({
      map: playerTex,
      transparent: true,
      alphaTest: 0.4,
      side: THREE.DoubleSide,
    });
    const playerMesh = new THREE.Mesh(playerGeo, playerMat);
    playerMesh.position.set(0, 0.9, 0);
    playerMesh.castShadow = true;
    scene.add(playerMesh);

    // 7. BUILD PHRA THAT SI SONG RAK PAGODA (The Sacred Golden Stupa landmark at (0, 0, -21))
    const stupaGroup = new THREE.Group();
    stupaGroup.position.set(0, 0, -21);

    // White square tiered bases
    const base1Geo = new THREE.BoxGeometry(4.5, 0.8, 4.5);
    const base1Mat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.8 });
    const base1 = new THREE.Mesh(base1Geo, base1Mat);
    base1.position.y = 0.4;
    base1.castShadow = true;
    base1.receiveShadow = true;
    stupaGroup.add(base1);

    const base2Geo = new THREE.BoxGeometry(3.6, 0.8, 3.6);
    const base2 = new THREE.Mesh(base2Geo, base1Mat);
    base2.position.y = 1.2;
    base2.castShadow = true;
    stupaGroup.add(base2);

    const base3Geo = new THREE.BoxGeometry(2.8, 0.8, 2.8);
    const base3 = new THREE.Mesh(base3Geo, base1Mat);
    base3.position.y = 2.0;
    base3.castShadow = true;
    stupaGroup.add(base3);

    // Golden dome of Stupa
    const domeGeo = new THREE.CylinderGeometry(1.0, 1.5, 2.0, 12);
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.8, roughness: 0.2 });
    const dome = new THREE.Mesh(domeGeo, goldMat);
    dome.position.y = 3.2;
    dome.castShadow = true;
    stupaGroup.add(dome);

    // Golden tall spire
    const spireGeo = new THREE.ConeGeometry(0.7, 4.2, 12);
    const spire = new THREE.Mesh(spireGeo, goldMat);
    spire.position.y = 6.0;
    spire.castShadow = true;
    stupaGroup.add(spire);

    // Sacred beacon light on top of pagoda
    const pagodaLight = new THREE.PointLight(0xfff7ed, 4.0, 15);
    pagodaLight.position.set(0, 8.5, 0);
    stupaGroup.add(pagodaLight);

    // Small glowing crown on pagoda tip
    const crownGeo = new THREE.SphereGeometry(0.2, 8, 8);
    const crownMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const crown = new THREE.Mesh(crownGeo, crownMat);
    crown.position.set(0, 8.1, 0);
    stupaGroup.add(crown);

    scene.add(stupaGroup);

    // 8. DECORATIVE ELEMENTS: Sacred pillars and Isan-style hanging lanterns
    const boundaryLanterns: THREE.Mesh[] = [];
    const positions = [
      [-15, -15], [15, -15], [-15, 15], [15, 15],
      [-22, -22], [22, -22], [-22, 22], [22, 22],
      [-5, -10], [5, -10], [-10, 5], [10, 5],
    ];

    positions.forEach(([lx, lz], i) => {
      // Small wooden pole
      const poleGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.5, 6);
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(lx, 1.25, lz);
      pole.castShadow = true;
      scene.add(pole);

      // Hanging red/orange balloon lantern
      const latGeo = new THREE.SphereGeometry(0.3, 8, 8);
      const latMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf97316 : 0xef4444 });
      const lantern = new THREE.Mesh(latGeo, latMat);
      lantern.position.set(lx, 2.5, lz);
      scene.add(lantern);
      boundaryLanterns.push(lantern);

      // Add soft warm point lights on some of them to add depth
      if (i % 3 === 0) {
        const softLight = new THREE.PointLight(0xf97316, 1.2, 5);
        softLight.position.set(lx, 2.4, lz);
        scene.add(softLight);
      }
    });

    // 9. INSTANTIATE GAME ENTITIES
    const items: Item3D[] = [];
    const itemGroup = new THREE.Group();
    scene.add(itemGroup);

    // Spawn 10 Sacred Bells randomly
    for (let i = 0; i < totalBellsToWin; i++) {
      let bx = (Math.random() - 0.5) * 38;
      let bz = (Math.random() - 0.5) * 32 - 4; // keep near or slightly ahead of pagoda

      // Ensure they don't spawn too close to Pagoda center
      while (Math.sqrt(bx * bx + bz * bz) < 3.0) {
        bx = (Math.random() - 0.5) * 38;
        bz = (Math.random() - 0.5) * 32 - 4;
      }

      const bellGroup = new THREE.Group();
      bellGroup.position.set(bx, 0.7, bz);

      // Outer gold circle on floor
      const ringGeo = new THREE.RingGeometry(0.5, 0.6, 16);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.65;
      bellGroup.add(ring);

      // Floating gold bell mesh representation
      const bellBodyGeo = new THREE.CylinderGeometry(0.2, 0.35, 0.5, 10);
      const bellBody = new THREE.Mesh(bellBodyGeo, goldMat);
      bellBody.position.y = 0.1;
      bellGroup.add(bellBody);

      const bellTipGeo = new THREE.SphereGeometry(0.18, 8, 8);
      const bellTip = new THREE.Mesh(bellTipGeo, goldMat);
      bellTip.position.y = 0.35;
      bellGroup.add(bellTip);

      itemGroup.add(bellGroup);

      items.push({
        mesh: bellGroup,
        x: bx,
        z: bz,
        y: 0.7,
        targetY: 0.7,
        type: 'bell',
        collected: false,
        pulseOffset: Math.random() * Math.PI * 2,
        isFalling: false,
      });
    }

    // Spawn 2 Rice baskets and 2 hearts for healing
    const extraItemsData: { type: 'rice' | 'heart'; color: number }[] = [
      { type: 'rice', color: 0xc084fc },
      { type: 'rice', color: 0xc084fc },
      { type: 'heart', color: 0xf43f5e },
      { type: 'heart', color: 0xf43f5e },
    ];

    extraItemsData.forEach((itemData) => {
      const rx = (Math.random() - 0.5) * 40;
      const rz = (Math.random() - 0.5) * 36;
      const extraGroup = new THREE.Group();
      extraGroup.position.set(rx, 0.7, rz);

      // Little floating cube painted according to type
      const boxGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
      const itemMat = new THREE.MeshStandardMaterial({
        color: itemData.color,
        roughness: 0.4,
        emissive: itemData.color,
        emissiveIntensity: 0.4,
      });
      const box = new THREE.Mesh(boxGeo, itemMat);
      extraGroup.add(box);

      itemGroup.add(extraGroup);
      items.push({
        mesh: extraGroup,
        x: rx,
        z: rz,
        y: 0.7,
        targetY: 0.7,
        type: itemData.type,
        collected: false,
        pulseOffset: Math.random() * Math.PI * 2,
        isFalling: false,
      });
    });

    // Helper to spawn a Sacred Mask item
    const spawnMaskItem = (mx: number, mz: number, isInitial: boolean) => {
      const maskGroup = new THREE.Group();
      
      // Start height: if initial, start on ground. If falling, start high in the sky!
      const startY = isInitial ? 0.75 : 12.0;
      maskGroup.position.set(mx, startY, mz);

      const maskPlaneGeo = new THREE.PlaneGeometry(1.1, 1.1);
      const maskPlaneMat = new THREE.MeshBasicMaterial({
        map: itemMaskTex,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
      });
      const maskMesh = new THREE.Mesh(maskPlaneGeo, maskPlaneMat);
      maskGroup.add(maskMesh);

      // Add a small red pointlight underneath
      const maskLight = new THREE.PointLight(0xef4444, 1.2, 3);
      maskLight.position.set(0, -0.3, 0);
      maskGroup.add(maskLight);

      itemGroup.add(maskGroup);

      items.push({
        mesh: maskGroup,
        x: mx,
        z: mz,
        y: startY,
        targetY: 0.75,
        type: 'mask',
        collected: false,
        pulseOffset: Math.random() * Math.PI * 2,
        isFalling: !isInitial,
      });
    };

    // Spawn 5 initial scattered masks
    for (let m = 0; m < 5; m++) {
      let mx = (Math.random() - 0.5) * 40;
      let mz = (Math.random() - 0.5) * 40;
      while (Math.sqrt(mx * mx + (mz - (-21)) ** 2) < 3.2) {
        mx = (Math.random() - 0.5) * 40;
        mz = (Math.random() - 0.5) * 40;
      }
      spawnMaskItem(mx, mz, true);
    }

    // --- BOSS, FIREBALL, AND WARP PORTAL SYSTEM ---
    let boss: any = null;
    const activeFireballs: any[] = [];
    const fireballGroup = new THREE.Group();
    scene.add(fireballGroup);

    let portalMesh: THREE.Mesh | null = null;
    let portalInner: THREE.Mesh | null = null;

    const spawnBoss3D = () => {
      const bossGroup = new THREE.Group();
      // Start high up and descend
      bossGroup.position.set(0, 10.0, -18);

      const bossPlaneGeo = new THREE.PlaneGeometry(3.6, 3.6);
      const bossPlaneMat = new THREE.MeshBasicMaterial({
        map: bossTex,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
      });
      const bossMesh = new THREE.Mesh(bossPlaneGeo, bossPlaneMat);
      bossGroup.add(bossMesh);

      // Cool purple pointlight for the Boss
      const bossLight = new THREE.PointLight(0xa855f7, 3.5, 12);
      bossLight.position.set(0, -0.6, 0);
      bossGroup.add(bossLight);

      scene.add(bossGroup);

      boss = {
        mesh: bossGroup,
        planeMesh: bossMesh,
        texture: bossTex,
        material: bossPlaneMat,
        x: 0,
        y: 10.0,
        z: -18,
        health: 12,
        maxHealth: 12,
        pulseTime: 0,
        state: 'spawning',
        stateTimer: 2.5,
        dashTargetX: 0,
        dashTargetZ: -18,
        currentFrame: 0,
        animTimer: 0,
        flashTimer: 0,
        activeRow: 0,
      };

      spawnParticles(0, 3.2, -18, 0xa855f7, 45);
      spawnFloatingText('👺 ราชันวิญญาณป่าปรากฏกายแล้ว! 👺', '#a855f7');
      audio.playHit();
    };

    const spawnFireball = (startX: number, startY: number, startZ: number, targetX: number, targetZ: number) => {
      const fbMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xef4444 })
      );
      fbMesh.position.set(startX, startY, startZ);

      const fbLight = new THREE.PointLight(0xf97316, 1.8, 6);
      fbMesh.add(fbLight);

      fireballGroup.add(fbMesh);

      const indicatorGeo = new THREE.RingGeometry(0.01, 1.5, 16);
      const indicatorMat = new THREE.MeshBasicMaterial({
        color: 0xef4444,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.5,
      });
      const indicatorMesh = new THREE.Mesh(indicatorGeo, indicatorMat);
      indicatorMesh.rotation.x = -Math.PI / 2;
      indicatorMesh.position.set(targetX, 0.08, targetZ);
      scene.add(indicatorMesh);

      activeFireballs.push({
        mesh: fbMesh,
        indicatorMesh,
        startX,
        startZ,
        targetX,
        targetZ,
        y: startY,
        vy: 12.0,
        timeToFall: 1.8,
        elapsedTime: 0,
        damageRadius: 1.6,
        active: true,
      });
    };

    const spawnWarpPortal = () => {
      const portalGeo = new THREE.TorusGeometry(1.5, 0.18, 16, 40);
      const portalMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.85 });
      portalMesh = new THREE.Mesh(portalGeo, portalMat);
      portalMesh.position.set(0, 1.8, -17);
      scene.add(portalMesh);

      const portalInnerGeo = new THREE.CylinderGeometry(1.3, 1.3, 0.04, 32);
      const portalInnerMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.35, side: THREE.DoubleSide });
      portalInner = new THREE.Mesh(portalInnerGeo, portalInnerMat);
      portalInner.rotation.x = Math.PI / 2;
      portalInner.position.set(0, 1.8, -17);
      scene.add(portalInner);

      gameStats.current.portalSpawned = true;
      spawnFloatingText('🌀 ประตูมิติวาร์ปสีมรกตปรากฏหน้าพระธาตุ! 🌀', '#10b981');
    };

    // 10. SPARKLY PARTICLES ENGINE
    const particles: Particle3D[] = [];
    const spawnParticles = (x: number, y: number, z: number, color: number, count = 8) => {
      for (let i = 0; i < count; i++) {
        const size = Math.random() * 0.12 + 0.05;
        const pGeo = new THREE.SphereGeometry(size, 4, 4);
        const pMat = new THREE.MeshBasicMaterial({ color });
        const pMesh = new THREE.Mesh(pGeo, pMat);
        pMesh.position.set(
          x + (Math.random() - 0.5) * 0.8,
          y + (Math.random() - 0.5) * 0.8,
          z + (Math.random() - 0.5) * 0.8
        );
        scene.add(pMesh);

        particles.push({
          mesh: pMesh,
          vx: (Math.random() - 0.5) * 3.5,
          vy: Math.random() * 2.5 + 1.5,
          vz: (Math.random() - 0.5) * 3.5,
          life: 0,
          maxLife: Math.random() * 25 + 15,
        });
      }
    };

    // 11. ENEMY SPIRITS SETUP (ผีป่า / Mischievous Forest Spirits)
    const spirits: Spirit3D[] = [];
    const spiritGroup = new THREE.Group();
    scene.add(spiritGroup);

    const spawnSpirit = (x: number, z: number, type: 'spirit' | 'golden_spirit' = 'spirit') => {
      const spGroup = new THREE.Group();
      spGroup.position.set(x, 0.8, z);

      // Clone the texture base so we can animate each enemy's frame individually
      const spTex = baseEnemyTex.clone();
      spTex.needsUpdate = true;

      // Create unique material instance per spirit
      const spMat = new THREE.MeshBasicMaterial({
        map: spTex,
        transparent: true,
        alphaTest: 0.35,
        side: THREE.DoubleSide,
      });

      // Distinct size and visual representation for enemies
      const faceGeo = new THREE.PlaneGeometry(1.6, 1.6);
      const face = new THREE.Mesh(faceGeo, spMat);
      face.position.y = 0.0;
      spGroup.add(face);

      // Soft point light below them
      const spLight = new THREE.PointLight(type === 'golden_spirit' ? 0xf59e0b : 0xef4444, 1.5, 4);
      spLight.position.set(0, -0.4, 0);
      spGroup.add(spLight);

      spiritGroup.add(spGroup);

      const maxHp = 2; // All enemies take 2 hits to defeat (first hit knockback, second hit flyout)

      spirits.push({
        mesh: spGroup,
        planeMesh: face,
        texture: spTex,
        material: spMat,
        x,
        z,
        vy: 0,
        angle: Math.random() * Math.PI * 2,
        speed: type === 'golden_spirit' ? 2.8 : 1.6 + Math.random() * 0.8,
        health: maxHp,
        maxHealth: maxHp,
        pulseTime: Math.random() * 10,
        type,
        currentFrame: 0,
        animTimer: 0,
        flashTimer: 0,
        attackFlashTimer: 0,
        knockbackX: 0,
        knockbackZ: 0,
        knockbackDuration: 0,
        state: 'walk',
      });
    };

    // Spawn 8 random spirits
    for (let k = 0; k < 8; k++) {
      let sx = (Math.random() - 0.5) * 40;
      let sz = (Math.random() - 0.5) * 36 - 2;
      while (Math.sqrt(sx * sx + sz * sz) < 5.0) {
        sx = (Math.random() - 0.5) * 40;
        sz = (Math.random() - 0.5) * 36 - 2;
      }
      spawnSpirit(sx, sz, k % 4 === 0 ? 'golden_spirit' : 'spirit');
    }

    // 11.5. RANDOM DYNAMIC GRASS SETUP
    const grassPatches: Grass3D[] = [];
    const grassGroup = new THREE.Group();
    scene.add(grassGroup);

    const grassGeo = new THREE.PlaneGeometry(1.3, 1.3);
    // Move pivot to bottom edge so Y scaling squashes it to the ground
    grassGeo.translate(0, 0.65, 0);

    const grassMat = new THREE.MeshBasicMaterial({
      map: grassTex,
      transparent: true,
      alphaTest: 0.35,
      side: THREE.DoubleSide,
    });

    // Spawn 40 random grass patches on the ground plane
    for (let g = 0; g < 40; g++) {
      let gx = (Math.random() - 0.5) * 46;
      let gz = (Math.random() - 0.5) * 46;

      // Ensure grass doesn't spawn right on top of Phra That stupa base
      while (Math.sqrt(gx * gx + (gz - (-21)) ** 2) < 3.2) {
        gx = (Math.random() - 0.5) * 46;
        gz = (Math.random() - 0.5) * 46;
      }

      const gMesh = new THREE.Mesh(grassGeo, grassMat);
      gMesh.position.set(gx, 0.0, gz);
      
      const rScaleY = 0.85 + Math.random() * 0.4;
      gMesh.scale.set(1.0, rScaleY, 1.0);

      grassGroup.add(gMesh);

      grassPatches.push({
        mesh: gMesh,
        x: gx,
        z: gz,
        baseScaleY: rScaleY,
        currentScaleY: rScaleY,
        isSteppedOn: false,
      });
    }

    // 12. PROJECTILES (ขว้างหน้ากากจำลองพลังมงคล)
    const projectiles: Projectile3D[] = [];
    const spawnMaskProjectile = (x: number, y: number, z: number, vx: number, vz: number) => {
      const projGeo = new THREE.SphereGeometry(0.3, 8, 8);
      const projMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
      const projMesh = new THREE.Mesh(projGeo, projMat);
      projMesh.position.set(x, y, z);
      scene.add(projMesh);

      projectiles.push({
        mesh: projMesh,
        x,
        z,
        vx,
        vz,
        life: 0,
      });
    };

    // 13. DANCE SKILL CIRCULAR AURA EFFECT (เต้นสร้าง Skill)
    const auraGeo = new THREE.RingGeometry(0.1, 0.2, 32);
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
    });
    const auraMesh = new THREE.Mesh(auraGeo, auraMat);
    auraMesh.rotation.x = -Math.PI / 2;
    auraMesh.position.y = 0.05;
    scene.add(auraMesh);

    // Initial resets
    gameStats.current.score = 0;
    gameStats.current.health = 5;
    gameStats.current.bells = 0;
    gameStats.current.playerX = 0;
    gameStats.current.playerZ = 0;
    gameStats.current.playerY = 0.9;
    gameStats.current.playerVY = 0;
    gameStats.current.isGrounded = true;
    gameStats.current.state = 'idle';
    syncReactStates();

    // 14. ANIMATION FRAME TICKER LOOP
    let animationId: number;
    let lastTime = performance.now();
    let maskSpawnTimer = 0.0;
    let randomEnemySpawnTimer = 0.0;
    let nextEnemySpawnThreshold = 1.0 + Math.random() * 2.0;

    const animateLoop = (now: number) => {
      // Delta time in seconds
      const deltaTime = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!isPaused && activeScreen === 'PLAY') {
        const stats = gameStats.current;

        // --- 8-DIRECTIONAL MOVEMENT ALGORITHM ---
        let dx = 0;
        let dz = 0;

        if (keys.current.left) dx = -1;
        if (keys.current.right) dx = 1;
        if (keys.current.forward) dz = -1;
        if (keys.current.backward) dz = 1;

        // Check if movement is active
        const isMoving = dx !== 0 || dz !== 0;

        // Apply Attack Cooldown / Lock movement slightly during action
        let movementSpeedMultiplier = 1.0;
        if (stats.state === 'attack') {
          movementSpeedMultiplier = 0.25;
        } else if (stats.state === 'dance') {
          movementSpeedMultiplier = 0.05;
        }

        if (isMoving && stats.state !== 'attack' && stats.state !== 'dance') {
          stats.state = 'walk';
          // Determine facing direction
          if (dx < 0) stats.facingRight = false;
          if (dx > 0) stats.facingRight = true;
        } else if (stats.state !== 'attack' && stats.state !== 'dance') {
          stats.state = 'idle';
        }

        // Normalize diagonal speed
        if (dx !== 0 && dz !== 0) {
          const mag = Math.sqrt(dx * dx + dz * dz);
          dx /= mag;
          dz /= mag;
        }

        // Move Player inside bounds
        const baseSpeed = 7.5;
        stats.playerX += dx * baseSpeed * movementSpeedMultiplier * deltaTime;
        stats.playerZ += dz * baseSpeed * movementSpeedMultiplier * deltaTime;

        // Clamp inside ground plane boundary
        stats.playerX = THREE.MathUtils.clamp(stats.playerX, -planeBound, planeBound);
        stats.playerZ = THREE.MathUtils.clamp(stats.playerZ, -planeBound, planeBound);

        // --- GRAVITY & JUMPING SYSTEM ---
        if (keys.current.jump && stats.isGrounded) {
          stats.playerVY = 13.5; // Upward force
          stats.isGrounded = false;
          audio.playJump();
          spawnParticles(stats.playerX, 0.1, stats.playerZ, 0xffffff, 10);
          keys.current.jump = false; // require release
        }

        // Apply gravity acceleration
        if (!stats.isGrounded) {
          stats.playerVY -= 38 * deltaTime; // gravity pull
          stats.playerY += stats.playerVY * deltaTime;

          // Collide with ground floor
          if (stats.playerY <= 0.9) {
            stats.playerY = 0.9;
            stats.playerVY = 0;
            stats.isGrounded = true;
            spawnParticles(stats.playerX, 0.1, stats.playerZ, 0xe5e7eb, 5);
          }
        }

        // Update 3D player mesh coordinates
        playerMesh.position.set(stats.playerX, stats.playerY, stats.playerZ);

        // Flip mesh horizontal scale based on facing direction
        playerMesh.scale.set(stats.facingRight ? 1.8 : -1.8, 1.8, 1.8);

        // Billboard style: Player ALWAYS faces the camera
        playerMesh.quaternion.copy(camera.quaternion);

        // Update player soft ambient glow
        playerGlowLight.position.set(stats.playerX, stats.playerY + 0.5, stats.playerZ);

        // --- ATTACK (P KEY) PUNCH/THROW MASK ---
        if (keys.current.attack && stats.attackCooldown <= 0 && stats.state !== 'dance') {
          stats.state = 'attack';
          stats.currentFrame = 0;
          stats.animationTimer = 0;
          stats.attackCooldown = 0.45; // seconds rate of fire
          audio.playAttack();

          // Spawn projectile moving forward
          const projDirX = stats.facingRight ? 12 : -12;
          spawnMaskProjectile(stats.playerX + (stats.facingRight ? 1 : -1), stats.playerY + 0.1, stats.playerZ, projDirX, 0);

          spawnParticles(stats.playerX + (stats.facingRight ? 0.8 : -0.8), stats.playerY, stats.playerZ, 0xf97316, 6);
          keys.current.attack = false;
        }

        // --- DANCE (O KEY) MASS PURIFY SKILL ---
        if (keys.current.dance && stats.danceCooldown <= 0 && stats.state !== 'attack') {
          stats.state = 'dance';
          stats.currentFrame = 0;
          stats.animationTimer = 0;
          stats.danceCooldown = 2.0; // seconds cooldown
          stats.skillsActiveTimer = 0.8; // aura active duration
          audio.playSelect();

          // Reset aura scale and make visible
          auraMesh.position.set(stats.playerX, 0.08, stats.playerZ);
          auraMesh.scale.set(1, 1, 1);
          auraMat.opacity = 0.95;

          // Perform circular area of effect damage/purification
          const purifyRadius = 6.2;
          spirits.forEach((sp) => {
            if (sp.state === 'flyout') return;
            const dist = Math.sqrt((sp.x - stats.playerX) ** 2 + (sp.z - stats.playerZ) ** 2);
            if (dist <= purifyRadius) {
              // Purify and fly out!
              sp.health = 0;
              sp.state = 'flyout';
              sp.vy = 15.0; // upwards speed
              sp.flashTimer = 1.5; // flash white rapidly

              stats.score += 35;
              stats.purifiedCount++;
              audio.playCollect();
              spawnParticles(sp.x, 0.8, sp.z, 0xfbbf24, 20);
              spawnFloatingText('SACRED PURIFIED! +35 ✨', '#fbbf24');
            }
          });

          spawnParticles(stats.playerX, stats.playerY, stats.playerZ, 0xfbbf24, 25);
          keys.current.dance = false;
        }

        // Reduce cooldown counters
        if (stats.attackCooldown > 0) stats.attackCooldown -= deltaTime;
        if (stats.danceCooldown > 0) stats.danceCooldown -= deltaTime;
        if (stats.invulnerableTimer > 0) stats.invulnerableTimer -= deltaTime;

        // Manage expanding skill aura mesh
        if (stats.skillsActiveTimer > 0) {
          stats.skillsActiveTimer -= deltaTime;
          const progress = 1.0 - (stats.skillsActiveTimer / 0.8);
          const currentRadius = progress * 6.0;
          auraMesh.scale.set(currentRadius, currentRadius, currentRadius);
          auraMat.opacity = 0.95 * (1.0 - progress);
          if (stats.skillsActiveTimer <= 0) {
            auraMat.opacity = 0;
          }
        }

        // --- SPRITE SHEET FRAME SELECTION LOGIC ---
        // Rows: Row 0 = Idle, Row 1 = Walk, Row 2 = Attack, Row 3 = Dance
        let activeRow = 0;
        if (stats.state === 'walk') activeRow = 1;
        if (stats.state === 'attack') activeRow = 2;
        if (stats.state === 'dance') activeRow = 3;

        // Frame ticker
        stats.animationTimer += deltaTime;
        const frameDuration = stats.state === 'attack' ? 0.08 : stats.state === 'dance' ? 0.09 : 0.14;
        if (stats.animationTimer >= frameDuration) {
          stats.currentFrame++;
          stats.animationTimer = 0;

          // Handle single-run actions
          if (stats.currentFrame >= 4) {
            if (stats.state === 'attack' || stats.state === 'dance') {
              // Return to idle
              stats.state = 'idle';
              stats.currentFrame = 0;
            } else {
              stats.currentFrame = 0;
            }
          }
        }

        // Update texture offset: column is currentFrame, row is activeRow
        // Width = 0.25, Height = 0.25
        const u = stats.currentFrame * 0.25;
        const v = (3 - activeRow) * 0.25;
        playerTex.offset.set(u, v);

        // --- UPDATE PROJECTILES ---
        for (let pIndex = projectiles.length - 1; pIndex >= 0; pIndex--) {
          const proj = projectiles[pIndex];
          proj.x += proj.vx * deltaTime;
          proj.mesh.position.x = proj.x;
          proj.mesh.rotation.z += 10 * deltaTime; // spinning effect
          proj.life += deltaTime;

          let hitSomething = false;

          // Border check
          if (Math.abs(proj.x) > planeBound || proj.life > 1.8) {
            hitSomething = true;
          } else {
            // Check collision against Boss
            if (boss && boss.state !== 'dead' && boss.state !== 'spawning') {
              const distToBoss = Math.sqrt((proj.x - boss.x) ** 2 + (proj.mesh.position.z - boss.z) ** 2);
              if (distToBoss < 2.0) { // Larger hitbox for Boss
                boss.health--;
                hitSomething = true;
                boss.flashTimer = 0.25;
                audio.playHit();
                spawnParticles(boss.x, boss.y, boss.z, 0xffffff, 15);
                spawnFloatingText(`BOSS DAMAGED! ${boss.health}/${boss.maxHealth} 💥`, '#ef4444');

                if (boss.health <= 0) {
                  boss.state = 'dead';
                  boss.stateTimer = 3.0; // death anim
                  audio.playCollect();
                  spawnParticles(boss.x, boss.y, boss.z, 0xfbbf24, 45);
                  spawnFloatingText('BOSS DEFEATED! 🏆✨', '#f59e0b');
                  
                  // Spawn warp portal
                  spawnWarpPortal();
                }
              }
            }

            if (!hitSomething) {
              // Check collision against spirits
              for (let sIndex = spirits.length - 1; sIndex >= 0; sIndex--) {
                const sp = spirits[sIndex];
                // Ignore already flying out spirits
                if (sp.state === 'flyout') continue;

                const dist = Math.sqrt((proj.x - sp.x) ** 2 + (proj.mesh.position.z - sp.z) ** 2);
                if (dist < 1.1) {
                  // Damage Spirit
                  sp.health--;
                  hitSomething = true;

                  if (sp.health <= 0) {
                    // Second hit: Fly out and disappear!
                    sp.state = 'flyout';
                    sp.vy = 15.0; // upwards speed
                    sp.flashTimer = 1.5; // flash white rapidly

                    stats.score += sp.type === 'golden_spirit' ? 45 : 25;
                    stats.purifiedCount++;
                    audio.playCollect();
                    spawnParticles(sp.x, 0.8, sp.z, sp.type === 'golden_spirit' ? 0xfbbf24 : 0xef4444, 22);
                    spawnFloatingText(sp.type === 'golden_spirit' ? 'GOLDEN PURIFIED! +45 👑' : 'SPIRIT PURIFIED! +25 👺', '#34d399');
                  } else {
                    // First hit: Knock back opposite to direction from player
                    sp.state = 'knockback';
                    sp.knockbackDuration = 0.38; // seconds of backward movement
                    
                    const dx = sp.x - stats.playerX;
                    const dz = sp.z - stats.playerZ;
                    const len = Math.sqrt(dx * dx + dz * dz) || 1;
                    sp.knockbackX = (dx / len) * 12.0; // speed
                    sp.knockbackZ = (dz / len) * 12.0;

                    sp.flashTimer = 0.25; // hit flash white
                    audio.playHit();
                    spawnParticles(sp.x, 0.8, sp.z, 0xffffff, 10);
                    spawnFloatingText('KNOCKBACK! 💥', '#fbbf24');
                  }
                  break;
                }
              }
            }
          }

          if (hitSomething) {
            scene.remove(proj.mesh);
            projectiles.splice(pIndex, 1);
          }
        }

        // --- UPDATE DECORATIVE LANTERNS (WIGGLE / BOUNCE ANIMATION) ---
        boundaryLanterns.forEach((lantern, index) => {
          lantern.position.y = 2.4 + Math.sin(now * 0.003 + index) * 0.12;
        });

        // --- RANDOM ENEMY SPAWN MECHANICS (Every 1-3 seconds) ---
        randomEnemySpawnTimer += deltaTime;
        if (randomEnemySpawnTimer >= nextEnemySpawnThreshold) {
          randomEnemySpawnTimer = 0.0;
          nextEnemySpawnThreshold = 1.0 + Math.random() * 2.0;

          // Spawn a random enemy offscreen or from a random direction around boundaries
          const angle = Math.random() * Math.PI * 2;
          const dist = 18.0 + Math.random() * 6.0;
          let rx = stats.playerX + Math.sin(angle) * dist;
          let rz = stats.playerZ + Math.cos(angle) * dist;
          // clamp to game boundary
          rx = THREE.MathUtils.clamp(rx, -planeBound + 1.5, planeBound - 1.5);
          rz = THREE.MathUtils.clamp(rz, -planeBound + 1.5, planeBound - 1.5);

          const isGolden = Math.random() < 0.25;
          spawnSpirit(rx, rz, isGolden ? 'golden_spirit' : 'spirit');
        }

        // --- BOSS FIGHT TRIGGER & AI UPDATE ---
        if (stats.purifiedCount >= 10 && !stats.bossSpawned) {
          stats.bossSpawned = true;
          spawnBoss3D();
        }

        if (boss) {
          boss.pulseTime += deltaTime;
          if (boss.flashTimer > 0) boss.flashTimer -= deltaTime;

          if (boss.state !== 'dead') {
            boss.stateTimer -= deltaTime;
          }

          // State actions
          if (boss.state === 'spawning') {
            // slowly descend from 10.0 to 2.4
            boss.y = THREE.MathUtils.lerp(boss.y, 2.4, 2.0 * deltaTime);
            if (boss.stateTimer <= 0) {
              boss.state = 'idle';
              boss.stateTimer = 2.0; // stay idle for 2s
            }
          } else if (boss.state === 'idle') {
            // Hover with a wave movement
            boss.y = 2.4 + Math.sin(boss.pulseTime * 4.0) * 0.25;
            if (boss.stateTimer <= 0) {
              // Dash to a new target coordinates near player
              boss.dashTargetX = THREE.MathUtils.clamp(stats.playerX + (Math.random() - 0.5) * 14.0, -18.0, 18.0);
              boss.dashTargetZ = THREE.MathUtils.clamp(stats.playerZ + (Math.random() - 0.5) * 14.0, -18.0, 18.0);
              boss.state = 'dashing';
              boss.stateTimer = 1.2;
            }
          } else if (boss.state === 'dashing') {
            // Move fast
            boss.x += (boss.dashTargetX - boss.x) * 4.8 * deltaTime;
            boss.z += (boss.dashTargetZ - boss.z) * 4.8 * deltaTime;
            boss.y = 2.4 + Math.sin(boss.pulseTime * 4.0) * 0.15;

            // spawn purple exhaust trails
            if (Math.random() < 0.22) {
              spawnParticles(boss.x, boss.y, boss.z, 0xa855f7, 2);
            }

            if (boss.stateTimer <= 0) {
              boss.state = 'warning';
              boss.stateTimer = 1.8; // warning scaling stage
              boss.activeRow = 1; // ready to attack row
            }
          } else if (boss.state === 'warning') {
            // Expands and shrinks warning indicators
            const scaleFactor = 1.0 + 0.3 * Math.sin(boss.stateTimer * 24.0);
            boss.planeMesh.scale.set(scaleFactor, scaleFactor, scaleFactor);
            boss.y = 2.4 + Math.sin(boss.pulseTime * 6.0) * 0.1;

            if (boss.stateTimer <= 0) {
              boss.state = 'attacking';
              boss.stateTimer = 1.0; // stay in attack animation for 1s
              
              // Shoot 3 targeted fireballs
              spawnFireball(boss.x, boss.y, boss.z, stats.playerX, stats.playerZ);
              spawnFireball(boss.x, boss.y, boss.z, stats.playerX + (Math.random() - 0.5) * 5, stats.playerZ + (Math.random() - 0.5) * 5);
              spawnFireball(boss.x, boss.y, boss.z, stats.playerX + (Math.random() - 0.5) * 5, stats.playerZ + (Math.random() - 0.5) * 5);
              
              spawnParticles(boss.x, boss.y, boss.z, 0xef4444, 15);
              spawnFloatingText('🔥 BOSS FIREBALLS! 🔥', '#ef4444');
            }
          } else if (boss.state === 'attacking') {
            // Keep normal size
            boss.planeMesh.scale.set(1, 1, 1);
            if (boss.stateTimer <= 0) {
              boss.state = 'idle';
              boss.stateTimer = 2.0;
              boss.activeRow = 0; // return to idle row
            }
          } else if (boss.state === 'dead') {
            // Spin, sink, and fade out
            boss.planeMesh.rotation.z += 8.0 * deltaTime;
            boss.y -= 1.8 * deltaTime;
            boss.material.opacity -= 0.55 * deltaTime;
            if (boss.material.opacity <= 0) {
              scene.remove(boss.mesh);
              boss.mesh.traverse((child: any) => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) child.material.dispose();
              });
              boss = null;
              stats.bossDefeated = true;
            }
          }

          if (boss) {
            // Update 3D coordinates
            boss.mesh.position.set(boss.x, boss.y, boss.z);
            // Billboarding rotation
            boss.mesh.quaternion.copy(camera.quaternion);

            // Turn towards player direction
            const isLeft = stats.playerX < boss.x;
            boss.planeMesh.scale.x = (isLeft ? 1 : -1) * Math.abs(boss.planeMesh.scale.x);

            // Flash effect when hit
            if (boss.flashTimer > 0) {
              boss.material.color.setRGB(4.0, 4.0, 4.0);
            } else {
              boss.material.color.setHex(0xffffff);
            }

            // Sprite sheet frame ticker
            boss.animTimer += deltaTime;
            const bossFrameDur = 0.2;
            if (boss.animTimer >= bossFrameDur) {
              boss.currentFrame = (boss.currentFrame + 1) % 2; // 2 frames
              boss.animTimer = 0.0;
            }

            const bu = boss.currentFrame * 0.5;
            const bv = (1 - boss.activeRow) * 0.5;
            boss.texture.offset.set(bu, bv);

            // Direct boss touch damage to player (if player is too close)
            if (boss.state !== 'spawning') {
              const dToBoss = Math.sqrt((boss.x - stats.playerX) ** 2 + (boss.z - stats.playerZ) ** 2);
              if (dToBoss < 1.8) {
                if (stats.invulnerableTimer <= 0 && stats.state !== 'dance') {
                  stats.health = Math.max(0, stats.health - 2); // Hits hard! -2 HP
                  stats.invulnerableTimer = 1.2;
                  audio.playHit();
                  spawnParticles(stats.playerX, stats.playerY + 0.4, stats.playerZ, 0xef4444, 30);
                  spawnFloatingText('BOSS TOUCH! -2 HP 💥', '#ef4444');

                  if (stats.health <= 0) {
                    setActiveScreen('GAMEOVER');
                    audio.stopBGM();
                    audio.playDefeat();
                  }
                }
              }
            }
          }
        }

        // --- UPDATE FIREBALLS ---
        for (let fIndex = activeFireballs.length - 1; fIndex >= 0; fIndex--) {
          const fb = activeFireballs[fIndex];
          fb.elapsedTime += deltaTime;
          const t = Math.min(fb.elapsedTime / fb.timeToFall, 1.0);

          const curX = fb.startX + (fb.targetX - fb.startX) * t;
          const curZ = fb.startZ + (fb.targetZ - fb.startZ) * t;
          const curY = fb.y * (1.0 - t) + 0.75 * t + 14.0 * Math.sin(t * Math.PI);

          fb.mesh.position.set(curX, curY, curZ);
          fb.mesh.rotation.y += 6.0 * deltaTime;

          // Pulse target indicator warning ring
          if (fb.indicatorMesh) {
            const indPulse = 1.0 + 0.2 * Math.sin(fb.elapsedTime * 14.0);
            fb.indicatorMesh.scale.set(indPulse, indPulse, 1);
          }

          if (t >= 1.0) {
            // EXPLODE!
            audio.playHit();
            spawnParticles(fb.targetX, 0.75, fb.targetZ, 0xef4444, 18);

            // Check damage radius
            const dToPlayer = Math.sqrt((fb.targetX - stats.playerX) ** 2 + (fb.targetZ - stats.playerZ) ** 2);
            if (dToPlayer < fb.damageRadius) {
              if (stats.invulnerableTimer <= 0 && stats.state !== 'dance') {
                stats.health = Math.max(0, stats.health - 1);
                stats.invulnerableTimer = 1.2;
                audio.playHit();
                spawnParticles(stats.playerX, stats.playerY + 0.4, stats.playerZ, 0xef4444, 18);
                spawnFloatingText('HIT BY FIREBALL! -1 ❤️', '#ef4444');

                if (stats.health <= 0) {
                  setActiveScreen('GAMEOVER');
                  audio.stopBGM();
                  audio.playDefeat();
                }
              }
            }

            // Disposal
            fireballGroup.remove(fb.mesh);
            scene.remove(fb.indicatorMesh);
            fb.mesh.geometry.dispose();
            (fb.mesh.material as THREE.Material).dispose();
            fb.indicatorMesh.geometry.dispose();
            (fb.indicatorMesh.material as THREE.Material).dispose();

            activeFireballs.splice(fIndex, 1);
          }
        }

        // --- UPDATE PORTAL MECHANICS ---
        if (portalMesh && portalInner) {
          portalMesh.rotation.z += 1.8 * deltaTime;
          portalInner.rotation.z -= 0.8 * deltaTime;

          const dToPortal = Math.sqrt(stats.playerX ** 2 + (stats.playerZ - (-17)) ** 2);
          if (dToPortal < 1.4) {
            setActiveScreen('ENDING');
            audio.stopBGM();
            audio.playVictory();
          }
        }

        // --- SPAWN FALLING MASKS OVER TIME ---
        maskSpawnTimer += deltaTime;
        if (maskSpawnTimer >= 8.5) {
          maskSpawnTimer = 0.0;
          let mx = (Math.random() - 0.5) * 44;
          let mz = (Math.random() - 0.5) * 44;
          while (Math.sqrt(mx * mx + (mz - (-21)) ** 2) < 3.2) {
            mx = (Math.random() - 0.5) * 44;
            mz = (Math.random() - 0.5) * 44;
          }
          spawnMaskItem(mx, mz, false);
          spawnFloatingText('หน้ากากสีแดงลอยร่วงมาพงป่า! 👹', '#ef4444');
        }

        // --- UPDATE ITEMS & DETECT COLLECTION ---
        items.forEach((item) => {
          if (item.collected) return;

          // Floating and falling bounce effects
          if (item.isFalling && item.mesh.position.y > item.targetY) {
            item.mesh.position.y -= 5.5 * deltaTime; // fall speed
            if (item.mesh.position.y <= item.targetY) {
              item.mesh.position.y = item.targetY;
              item.isFalling = false;
              spawnParticles(item.x, item.mesh.position.y, item.z, 0xef4444, 12);
            }
          } else {
            item.mesh.position.y = item.targetY + Math.sin(now * 0.004 + item.pulseOffset) * 0.18;
          }

          // Billboard style rotation for items that use maps (like mask)
          if (item.type === 'mask') {
            item.mesh.quaternion.copy(camera.quaternion);
          } else {
            item.mesh.rotation.y += 1.2 * deltaTime; // spin normal objects
          }

          // Dist check
          const dist = Math.sqrt((item.x - stats.playerX) ** 2 + (item.z - stats.playerZ) ** 2);
          if (dist < 1.1) {
            item.collected = true;
            itemGroup.remove(item.mesh);
            audio.playCollect();

            if (item.type === 'bell') {
              stats.bells++;
              stats.score += 15;
              spawnParticles(item.x, 0.8, item.z, 0xfbbf24, 15);
              spawnFloatingText('+1 Sacred Bell! 🔔', '#fbbf24');
            } else if (item.type === 'rice') {
              stats.score += 25;
              spawnParticles(item.x, 0.8, item.z, 0xc084fc, 15);
              spawnFloatingText('+25 Isan Sticky Rice! 🍙', '#a855f7');
            } else if (item.type === 'heart') {
              stats.health = Math.min(stats.health + 1, maxHealth);
              spawnParticles(item.x, 0.8, item.z, 0xf43f5e, 20);
              spawnFloatingText('+1 Extra Life! ❤️', '#f43f5e');
            } else if (item.type === 'mask') {
              stats.health = Math.min(stats.health + 1, maxHealth);
              stats.score += 10;
              spawnParticles(item.x, 0.8, item.z, 0xef4444, 20);
              spawnFloatingText('Sacred Mask Collected! +1 HP ❤️', '#ef4444');
            }
          }
        });

        // --- UPDATE SPIRITS (AI PATROL, WANDER, KNOCKBACK, FLYOUT) ---
        spirits.forEach((sp) => {
          sp.pulseTime += deltaTime;
          const distToPlayer = Math.sqrt((sp.x - stats.playerX) ** 2 + (sp.z - stats.playerZ) ** 2);

          // 1. If in FLYOUT state (being launched out of the screen on 2nd hit)
          if (sp.state === 'flyout') {
            // Update vertical speed (launch upwards)
            sp.vy -= 16.0 * deltaTime; // gravity pull
            sp.mesh.position.y += sp.vy * deltaTime;

            // Spin wildly
            sp.mesh.rotation.z += 18.0 * deltaTime;

            // Flash white rapidly
            sp.flashTimer -= deltaTime;
            const flashWhite = Math.sin(sp.pulseTime * 45) > 0;
            if (flashWhite) {
              sp.material.color.setRGB(4.0, 4.0, 4.0);
            } else {
              sp.material.color.setRGB(1.0, 1.0, 1.0);
            }

            // Fade opacity
            sp.material.opacity -= 1.4 * deltaTime;

            // Moving in knockback trajectory
            sp.x += sp.knockbackX * 0.4 * deltaTime;
            sp.z += sp.knockbackZ * 0.4 * deltaTime;
            sp.mesh.position.x = sp.x;
            sp.mesh.position.z = sp.z;

            // If completely faded or deep under floor / high above, reset/respawn at a far distance
            if (sp.material.opacity <= 0 || sp.mesh.position.y < -1.0) {
              sp.x = (Math.random() - 0.5) * 42;
              sp.z = (Math.random() - 0.5) * 42;
              // Keep away from Pagoda center
              while (Math.sqrt(sp.x * sp.x + (sp.z - (-21)) ** 2) < 4.0) {
                sp.x = (Math.random() - 0.5) * 42;
                sp.z = (Math.random() - 0.5) * 42;
              }
              sp.health = sp.maxHealth;
              sp.mesh.position.set(sp.x, 0.8, sp.z);
              sp.mesh.rotation.set(0, 0, 0);
              sp.material.opacity = 1.0;
              sp.state = 'walk';
              sp.vy = 0;
              sp.knockbackDuration = 0;
            }
            return; // Skip other behaviors
          }

          // 2. Handle KNOCKBACK state (on 1st hit)
          if (sp.state === 'knockback') {
            sp.x += sp.knockbackX * deltaTime;
            sp.z += sp.knockbackZ * deltaTime;
            sp.knockbackDuration -= deltaTime;

            if (sp.knockbackDuration <= 0) {
              sp.state = 'walk';
            }
          } 
          // 3. Normal Walk/Patrol movement
          else {
            if (distToPlayer < 12.0) {
              // Aggro state: walk directly towards player
              const angleToPlayer = Math.atan2(stats.playerX - sp.x, stats.playerZ - sp.z);
              sp.x += Math.sin(angleToPlayer) * sp.speed * deltaTime;
              sp.z += Math.cos(angleToPlayer) * sp.speed * deltaTime;
            } else {
              // Patrol state: wander randomly
              if (Math.random() < 0.02) {
                sp.angle = Math.random() * Math.PI * 2;
              }
              sp.x += Math.sin(sp.angle) * (sp.speed * 0.5) * deltaTime;
              sp.z += Math.cos(sp.angle) * (sp.speed * 0.5) * deltaTime;
            }
          }

          // Bound clamp
          sp.x = THREE.MathUtils.clamp(sp.x, -planeBound, planeBound);
          sp.z = THREE.MathUtils.clamp(sp.z, -planeBound, planeBound);
          sp.mesh.position.x = sp.x;
          sp.mesh.position.z = sp.z;

          // Subtle floating bobbing movement
          sp.mesh.position.y = 0.85 + Math.sin(sp.pulseTime * 4) * 0.15;

          // Billboard style rotation (always face camera)
          sp.mesh.quaternion.copy(camera.quaternion);

          // Direction flip scale: hurn-sai-pen-kha-lak (facing left is default)
          // So if player is on the left of enemy (playerX < enemyX), face left (scale.x > 0).
          // If player is on the right of enemy (playerX > enemyX), face right (scale.x < 0).
          const isLeft = stats.playerX < sp.x;
          sp.planeMesh.scale.set(isLeft ? 1.6 : -1.6, 1.6, 1.6);

          // 4. Hit flash white & Red attack flashing logic
          if (sp.flashTimer > 0) {
            sp.flashTimer -= deltaTime;
            // High exposure pure white flash
            sp.material.color.setRGB(4.0, 4.0, 4.0);
          } else if (distToPlayer < 1.4 && sp.state !== 'knockback') {
            // Flash red rapidly while in attack range!
            sp.attackFlashTimer += deltaTime * 12;
            const isRed = Math.sin(sp.attackFlashTimer) > 0;
            if (isRed) {
              sp.material.color.setHex(0xef4444); // pure red
            } else {
              sp.material.color.setHex(sp.type === 'golden_spirit' ? 0xffea75 : 0xffffff);
            }
          } else {
            // Restore default colors based on spirit type
            sp.material.color.setHex(sp.type === 'golden_spirit' ? 0xffea75 : 0xffffff);
          }

          // 5. Sprite Sheet Ticker & Frame Selection
          // Row 0 = Stand/Idle (Attacking / knocked back / idle)
          // Row 1 = Walk (Moving)
          let activeRow = 1;
          if (distToPlayer < 1.4 || sp.state === 'knockback') {
            activeRow = 0; // stand
          }

          sp.animTimer += deltaTime;
          const frameDuration = 0.12;
          if (sp.animTimer >= frameDuration) {
            sp.currentFrame = (sp.currentFrame + 1) % 4;
            sp.animTimer = 0;
          }

          // Offset textures
          const u = sp.currentFrame * 0.25;
          const v = (1 - activeRow) * 0.5;
          sp.texture.offset.set(u, v);

          // 6. Check direct touch damage to player
          if (distToPlayer < 1.05) {
            if (stats.invulnerableTimer <= 0 && stats.state !== 'dance') {
              // Damage player
              stats.health--;
              stats.invulnerableTimer = 1.2; // 1.2s flashing shield
              audio.playHit();
              spawnParticles(stats.playerX, stats.playerY, stats.playerZ, 0xef4444, 25);
              spawnFloatingText('-1 HP! 💥', '#ef4444');

              // Knockback spirit away
              const angle = Math.atan2(sp.x - stats.playerX, sp.z - stats.playerZ);
              sp.x += Math.sin(angle) * 4.0;
              sp.z += Math.cos(angle) * 4.0;

              // Check gameover
              if (stats.health <= 0) {
                setActiveScreen('GAMEOVER');
                audio.stopBGM();
                audio.playDefeat();
              }
            }
          }
        });

        // --- UPDATE GRASS STEPPING MECHANICS ---
        grassPatches.forEach((grass) => {
          const distToPlayer = Math.sqrt((grass.x - stats.playerX) ** 2 + (grass.z - stats.playerZ) ** 2);
          
          // If player steps on it, squash flat (scale.y -> 0.08)
          // If player steps off, stretch back (scale.y -> baseScaleY)
          const isStepping = distToPlayer < 0.75;
          grass.isSteppedOn = isStepping;

          const targetScaleY = grass.isSteppedOn ? 0.08 : grass.baseScaleY;
          // Smoothly lerp scale.y
          grass.currentScaleY += (targetScaleY - grass.currentScaleY) * 12.0 * deltaTime;
          grass.mesh.scale.set(1.0, grass.currentScaleY, 1.0);

          // Billboard style rotation
          grass.mesh.quaternion.copy(camera.quaternion);
        });

        // --- CHECK WINNING CRITERIA ---
        // Player collects 10 bells and returns to Phra That Stupa
        const distToStupa = Math.sqrt(stats.playerX ** 2 + (stats.playerZ - (-21)) ** 2);
        if (stats.bells >= totalBellsToWin && distToStupa < 2.5) {
          setActiveScreen('VICTORY');
          audio.stopBGM();
          audio.playVictory();
          // Spectacular golden fireflies celebration
          for (let k = 0; k < 6; k++) {
            setTimeout(() => {
              spawnParticles(0, 4, -21, 0xfbbf24, 30);
            }, k * 250);
          }
        }

        // --- UPDATE SPARKLY PARTICLES ---
        for (let pIndex = particles.length - 1; pIndex >= 0; pIndex--) {
          const p = particles[pIndex];
          p.mesh.position.x += p.vx * deltaTime;
          p.mesh.position.y += p.vy * deltaTime;
          p.mesh.position.z += p.vz * deltaTime;
          p.life++;

          // Fade scale
          const lifeRatio = p.life / p.maxLife;
          const currentScale = 1.0 - lifeRatio;
          p.mesh.scale.set(currentScale, currentScale, currentScale);

          if (p.life >= p.maxLife) {
            scene.remove(p.mesh);
            particles.splice(pIndex, 1);
          }
        }

        // --- CAMERA LERP SMOOTH FOLLOW ---
        // Smoothly follow player coordinates
        const targetCamX = stats.playerX;
        const targetCamY = stats.playerY + 7.5;
        const targetCamZ = stats.playerZ + 10.5;

        camera.position.x += (targetCamX - camera.position.x) * 4.8 * deltaTime;
        camera.position.y += (targetCamY - camera.position.y) * 4.8 * deltaTime;
        camera.position.z += (targetCamZ - camera.position.z) * 4.8 * deltaTime;

        // Camera always points slightly above player position
        camera.lookAt(new THREE.Vector3(stats.playerX, stats.playerY + 0.6, stats.playerZ));

        // Sync local React stats on tick
        syncReactStates(boss);
      }

      // Render Scene
      renderer.render(scene, camera);

      // Next tick
      animationId = requestAnimationFrame(animateLoop);
    };

    animationId = requestAnimationFrame(animateLoop);

    // 15. WINDOW RESIZE CLEANUP HANDLER
    const handleResize = () => {
      if (!canvas || !renderer) return;
      const w = canvas.clientWidth || 800;
      const h = canvas.clientHeight || 450;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    window.addEventListener('resize', handleResize);

    // CLEANUP MEMORY ON UNMOUNT
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);

      // Dispose ThreeJS resources
      scene.clear();
      renderer.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      playerGeo.dispose();
      playerMat.dispose();
      base1Geo.dispose();
      base1Mat.dispose();
      base2Geo.dispose();
      base3Geo.dispose();
      domeGeo.dispose();
      goldMat.dispose();
      spireGeo.dispose();
      crownGeo.dispose();
      crownMat.dispose();
      auraGeo.dispose();
      auraMat.dispose();
      grassGeo.dispose();
      grassMat.dispose();
      baseEnemyTex.dispose();
      grassTex.dispose();
      itemMaskTex.dispose();
      bossTex.dispose();
    };
  }, [isPaused, activeScreen]);

  // Automatic NPC walk-in timer
  useEffect(() => {
    if (activeScreen === 'ENDING' && endingState === 'dialogue' && isNpcWalking) {
      const timer = setTimeout(() => {
        setIsNpcWalking(false);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [activeScreen, endingState, isNpcWalking]);

  // Restart standard level loop
  const handleRestartLevel = () => {
    audio.playSelect();
    setActiveScreen('PLAY');
    setIsPaused(false);
    gameStats.current.score = 0;
    gameStats.current.health = 5;
    gameStats.current.bells = 0;
    gameStats.current.playerX = 0;
    gameStats.current.playerZ = 0;
    gameStats.current.playerY = 0.9;
    gameStats.current.playerVY = 0;
    gameStats.current.isGrounded = true;
    gameStats.current.state = 'idle';
    gameStats.current.purifiedCount = 0;
    gameStats.current.bossSpawned = false;
    gameStats.current.bossDefeated = false;
    gameStats.current.portalSpawned = false;
    setEndingState('dialogue');
    setDialogueIndex(0);
    setIsNpcWalking(true);
    syncReactStates();
    if (!isMuted) {
      audio.startBGM();
    }
  };

  const handleReturnToMenu = () => {
    audio.playSelect();
    audio.stopBGM();
    setGameState('MENU');
  };

  return (
    <div ref={mountRef} className="relative min-h-screen bg-[#050409] flex flex-col items-center justify-center p-4 overflow-hidden select-none font-sans text-white">
      
      {/* Absolute Overlay notifications / floating texts */}
      <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
        {floatingTexts.map((text) => (
          <motion.div
            key={text.id}
            initial={{ opacity: 1, y: text.y, scale: 0.8 }}
            animate={{ opacity: 0, y: text.y - 80, scale: 1.2 }}
            transition={{ duration: 1.4, ease: 'easeOut' }}
            className="absolute font-sans font-bold text-base tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] whitespace-nowrap"
            style={{ left: `${text.x}px` }}
          >
            <span style={{ color: text.color }}>{text.text}</span>
          </motion.div>
        ))}
      </div>

      {/* Modern HUD Overlay */}
      <div className="w-full max-w-4xl flex flex-col sm:flex-row justify-between items-center bg-zinc-950/90 border border-[#f97316]/20 px-5 py-3 rounded-2xl backdrop-blur-md z-20 mb-3 shadow-[0_10px_30px_rgba(0,0,0,0.8)] gap-3 relative">
        
        {/* Life indicator */}
        <div className="flex items-center space-x-2 shrink-0">
          <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider mr-1">LIFE:</span>
          {Array.from({ length: maxHealth }).map((_, i) => (
            <Heart
              key={i}
              className={`w-5 h-5 ${
                i < health
                  ? 'text-[#f97316] fill-[#f97316] animate-pulse'
                  : 'text-zinc-800'
              } transition-colors`}
            />
          ))}
        </div>

        {/* Bells Collection Progress Slider */}
        <div className="flex-grow max-w-sm w-full mx-2 px-1">
          <div className="flex justify-between items-center text-[10px] text-stone-400 mb-1">
            <span className="flex items-center"><Navigation className="w-3.5 h-3.5 mr-1 text-[#f97316]" /> สะสมกระดิ่งหมากกะแหล่งมงคล</span>
            <span className="font-mono text-amber-500">{bellsCollected} / {totalBellsToWin}</span>
          </div>
          
          <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden border border-zinc-800 p-0.5 relative">
            <motion.div
              className="bg-gradient-to-r from-orange-600 via-amber-500 to-yellow-400 h-full rounded-full shadow-[0_0_8px_rgba(249,115,22,0.4)]"
              style={{ width: `${(bellsCollected / totalBellsToWin) * 100}%` }}
              animate={{ width: `${(bellsCollected / totalBellsToWin) * 100}%` }}
              transition={{ ease: 'linear' }}
            />
          </div>
        </div>

        {/* Scores & Sound toggles */}
        <div className="flex items-center space-x-6 shrink-0">
          
          {/* Score tracker */}
          <div className="flex items-center space-x-1.5 bg-orange-950/20 px-3 py-1 rounded-lg border border-[#f97316]/20">
            <Award className="w-4.5 h-4.5 text-amber-500" />
            <span className="text-[10px] text-stone-400 font-sans">แต้มบุญ:</span>
            <span className="text-xs font-mono text-amber-400 font-bold">{score}</span>
          </div>

          {/* Sound toggle */}
          <button
            onClick={handleToggleMute}
            className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4.5 h-4.5" /> : <Volume2 className="w-4.5 h-4.5 text-[#f97316] animate-pulse" />}
          </button>
        </div>
      </div>

      {/* The Central Canvas Stage Area */}
      <div className="relative border-2 border-zinc-900 rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.9)] z-10 bg-zinc-950 max-w-full">
        
        {/* Boss Health Bar Overlay */}
        <AnimatePresence>
          {bossActive && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-4 left-1/2 transform -translate-x-1/2 w-80 bg-zinc-950/95 border border-purple-500/40 p-2.5 rounded-xl flex flex-col items-center space-y-1 z-30 shadow-[0_4px_25px_rgba(168,85,247,0.3)] font-sans"
            >
              <div className="flex justify-between w-full text-[9px] text-purple-400 font-bold uppercase tracking-widest px-1">
                <span className="flex items-center gap-1">👺 ราชันวิญญาณป่า (SPIRIT EMPEROR)</span>
                <span>{bossHP} / {bossMaxHP} HP</span>
              </div>
              <div className="w-full bg-zinc-900 rounded-full h-2.5 overflow-hidden border border-purple-950/80">
                <div 
                  className="bg-gradient-to-r from-purple-600 via-fuchsia-500 to-red-500 h-full transition-all duration-300"
                  style={{ width: `${(bossHP / bossMaxHP) * 100}%` }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <canvas
          ref={canvasRef}
          width={800}
          height={450}
          className="block max-w-full aspect-[16/9] w-[800px] h-[450px]"
        />

        {/* Tutorial Guidance Overlay */}
        <AnimatePresence>
          {showTutorial && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute top-4 left-4 right-4 bg-black/85 border border-zinc-800 p-4 rounded-2xl backdrop-blur-md flex items-start space-x-3 text-xs z-30"
            >
              <Info className="w-5 h-5 text-[#f97316] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-stone-100 uppercase tracking-wide">คู่มือการผจญภัย 3D ด่านซ้าย</p>
                <p className="text-stone-300 leading-relaxed">
                  เคลื่อนที่ในทิศทาง 8 มิติตามใจนึกด้วยปุ่ม <code className="bg-zinc-900 border border-zinc-800 px-1 py-0.5 rounded text-[#f97316] font-mono">WASD</code> หรือ <code className="bg-zinc-900 border border-zinc-800 px-1 py-0.5 rounded text-[#f97316] font-mono">ลูกศร</code>
                  <br />
                  - กดปุ่ม <code className="bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded text-amber-500 font-mono">P</code> เพื่อขว้างหน้ากากโจมตีผีป่าสะกดวิญญาณ
                  <br />
                  - กดปุ่ม <code className="bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded text-amber-500 font-mono">O</code> เพื่อออกลวดลายเต้นรำสะกดผีป่ารอบตัวเป็นวงกว้าง!
                  <br />
                  - รวบรวมกระดิ่งสีทอง <strong>หมากกะแหล่ง 10 ชิ้น</strong> แล้วรีบเดินทางกลับคืนสู่ <strong>พระธาตุศรีสองรัก</strong> (เจดีย์ทองส่วนลึกสุด) เพื่อบรรลุพิธีกรรม!
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Flashing Vignette when Hit */}
        <AnimatePresence>
          {health < maxHealth && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.2, 0] }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-red-600 pointer-events-none mix-blend-color-burn"
            />
          )}
        </AnimatePresence>

        {/* Bottom Panel Key Assist Overlay */}
        <div className="absolute bottom-3 left-4 right-4 flex justify-between items-center pointer-events-none bg-black/75 border border-zinc-900/60 px-3 py-1.5 rounded-xl backdrop-blur-xs">
          <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-sans">ปุ่มควบคุมหน้ากาก:</span>
          
          <div className="flex flex-wrap gap-2 text-[10px] text-stone-300 font-sans justify-end">
            <div className="flex items-center bg-zinc-900/80 border border-zinc-800 px-2 py-0.5 rounded">
              <span className="font-mono font-bold text-[#f97316] mr-1">W A S D</span> เดิน 8 ทิศทาง
            </div>
            <div className="flex items-center bg-zinc-900/80 border border-zinc-800 px-2 py-0.5 rounded">
              <span className="font-mono font-bold text-amber-500 mr-1">SPACE</span> กระโดด
            </div>
            <div className="flex items-center bg-zinc-900/80 border border-zinc-800 px-2 py-0.5 rounded">
              <span className="font-mono font-bold text-amber-500 mr-1">P</span> โจมตี
            </div>
            <div className="flex items-center bg-zinc-900/80 border border-zinc-800 px-2 py-0.5 rounded">
              <span className="font-mono font-bold text-amber-500 mr-1">O</span> เต้นสร้าง Skill
            </div>
            <div className="flex items-center bg-zinc-900/80 border border-zinc-800 px-2 py-0.5 rounded">
              <span className="font-mono font-bold text-amber-500 mr-1">ESC</span> พักเกม
            </div>
          </div>
        </div>

        {/* Pause Overlay Screen */}
        <AnimatePresence>
          {isPaused && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center space-y-4 z-40"
            >
              <h3 className="text-3xl font-bold text-[#f97316]" style={{ fontFamily: "'Kanit', sans-serif" }}>พักการผจญภัย</h3>
              <p className="text-sm text-stone-400">ผีตาโขนผู้กล้ากำลังพำนัก จิตใจสงบแล้วกลับเข้าสู่งานบุญหลวง</p>
              
              <div className="flex space-x-4 pt-2">
                <button
                  id="btn-resume"
                  onClick={() => setIsPaused(false)}
                  className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 font-bold text-stone-950 text-sm cursor-pointer hover:scale-103 active:scale-98 transition-all font-sans"
                >
                  เดินทางต่อ (RESUME)
                </button>
                <button
                  id="btn-quit"
                  onClick={handleReturnToMenu}
                  className="py-2.5 px-6 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-stone-200 text-sm cursor-pointer transition-all font-sans"
                >
                  ออกสู่เมนูหลัก (EXIT)
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Victory Screen Overlay */}
        <AnimatePresence>
          {activeScreen === 'VICTORY' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 bg-black/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-40"
            >
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.15 }}
                className="text-center space-y-4 max-w-md"
              >
                <div className="w-16 h-16 bg-gradient-to-tr from-amber-400 to-yellow-300 rounded-full flex items-center justify-center mx-auto text-3xl shadow-[0_0_20px_rgba(245,158,11,0.5)]">
                  🏆
                </div>
                
                <h3 
                  className="text-3xl font-extrabold text-[#f97316]"
                  style={{ fontFamily: "'Kanit', sans-serif" }}
                >
                  พิทักษ์ด่านซ้ายสำเร็จ!
                </h3>

                <p className="text-xs text-stone-300 leading-relaxed font-sans">
                  คุณได้นำพา <strong>หมากกะแหล่งมงคลทั้ง 10 ชิ้น</strong> กลับมาประดิษฐาน ณ เจดีย์ศักดิ์สิทธิ์ <strong>พระธาตุศรีสองรัก</strong> พลังมนตราแห่งความอบอุ่นแผ่กระจายขจัดพายุหมอก สะกดจิตวิญญาณป่าทั้งหมดให้ร่มเย็นเป็นสุข ประเพณีบุญหลวงด่านซ้ายกลับมางดงามตระการตาอีกครั้ง!
                </p>

                {/* Score Stats */}
                <div className="bg-zinc-900/90 border border-[#f97316]/15 rounded-xl p-4 flex justify-around items-center">
                  <div>
                    <div className="text-[9px] text-stone-500 uppercase tracking-widest">คะแนนบุญรวม</div>
                    <div className="text-xl font-mono font-bold text-amber-500">{score} แต้ม</div>
                  </div>
                  <div className="h-8 w-px bg-zinc-800" />
                  <div>
                    <div className="text-[9px] text-stone-500 uppercase tracking-widest">สิริมงคลด่านซ้าย</div>
                    <div className="text-sm font-sans font-bold text-green-400">ผู้กล้ากะแหล่งทอง 🛡️</div>
                  </div>
                </div>

                <div className="flex justify-center space-x-4 pt-2">
                  <button
                    id="btn-retry-win"
                    onClick={handleRestartLevel}
                    className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 font-bold text-stone-950 text-sm cursor-pointer hover:scale-103 active:scale-98 transition-all font-sans flex items-center space-x-2"
                  >
                    <RotateCcw className="w-4 h-4 stroke-[3px]" />
                    <span>เล่นอีกครั้ง (PLAY AGAIN)</span>
                  </button>
                  <button
                    id="btn-back-menu-win"
                    onClick={handleReturnToMenu}
                    className="py-2.5 px-6 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-stone-200 text-sm cursor-pointer transition-all font-sans flex items-center space-x-2"
                  >
                    <Home className="w-4 h-4" />
                    <span>กลับสู่หน้าแรก (HOME)</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Ending Screen Overlay */}
        <AnimatePresence>
          {activeScreen === 'ENDING' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-6 z-40"
            >
              {endingState === 'dialogue' ? (
                <div className="relative w-full max-w-2xl h-full flex flex-col justify-between py-6">
                  
                  {/* Top Header */}
                  <div className="text-center space-y-1">
                    <span className="text-[10px] uppercase tracking-widest text-emerald-400 font-extrabold px-3 py-1 bg-emerald-950/60 border border-emerald-500/30 rounded-full">
                      🏆 ปราบบอสสำเร็จ - มิติสิ้นสุดความมืด 🏆
                    </span>
                    <h3 className="text-lg font-bold text-stone-200 mt-2" style={{ fontFamily: "'Kanit', sans-serif" }}>
                      พิธีศักดิ์สิทธิ์ ณ วิหารพระธาตุศรีสองรัก
                    </h3>
                  </div>

                  {/* Character Stage (Left and Right) */}
                  <div className="relative flex-grow flex items-end justify-between px-10 pb-16">
                    {/* Left Character: Player */}
                    <div 
                      className="flex flex-col items-center space-y-3 transition-all duration-300"
                      style={{
                        filter: !isNpcWalking && endingDialogue[dialogueIndex]?.speaker === 'npc' ? 'brightness(0.5)' : 'brightness(1)',
                        opacity: !isNpcWalking && endingDialogue[dialogueIndex]?.speaker === 'npc' ? 0.6 : 1,
                        transform: !isNpcWalking && endingDialogue[dialogueIndex]?.speaker === 'player' ? 'scale(1.08)' : 'scale(0.96)',
                      }}
                    >
                      <div className="relative">
                        {/* Green glow aura for player */}
                        <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full scale-125 animate-pulse" />
                        <EndingPlayerSprite />
                      </div>
                      <div className="bg-orange-950/80 border border-orange-500/40 text-orange-400 text-[10px] font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-lg">
                        ผู้กล้าผีตาโขน
                      </div>
                    </div>

                    {/* Right Character: NPC */}
                    <motion.div 
                      className="flex flex-col items-center space-y-3 transition-all duration-300"
                      initial={{ x: 250, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ duration: 2.5, ease: 'easeOut' }}
                      style={{
                        filter: !isNpcWalking && endingDialogue[dialogueIndex]?.speaker === 'player' ? 'brightness(0.5)' : 'brightness(1)',
                        opacity: !isNpcWalking && endingDialogue[dialogueIndex]?.speaker === 'player' ? 0.6 : 1,
                        transform: !isNpcWalking && endingDialogue[dialogueIndex]?.speaker === 'npc' ? 'scale(1.08)' : 'scale(0.96)',
                      }}
                    >
                      <div className="relative">
                        {/* Golden glow aura for NPC */}
                        <div className="absolute inset-0 bg-amber-500/10 blur-xl rounded-full scale-125 animate-pulse" />
                        <EndingNpcSprite isWalking={isNpcWalking} />
                      </div>
                      <div className="bg-zinc-900 border border-zinc-700 text-stone-300 text-[10px] font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-lg">
                        ผู้อาวุโสด่านซ้าย
                      </div>
                    </motion.div>
                  </div>

                  {/* RPG Dialogue Box at Bottom */}
                  <div className="w-full z-10 bg-zinc-950/95 border border-zinc-800 p-5 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.8)] relative">
                    {isNpcWalking ? (
                      <div 
                        onClick={() => setIsNpcWalking(false)}
                        className="h-24 flex flex-col justify-center items-center space-y-2 cursor-pointer"
                      >
                        <p className="text-stone-400 text-xs italic animate-pulse text-center">
                          * ผู้อาวุโสแห่งบ้านด่านซ้ายกำลังเดินก้าวผ่านสายหมอกสีทองเข้ามาหาคุณ... *
                        </p>
                        <span className="text-[9px] text-stone-600 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
                          คลิกเพื่อข้ามฉากเดิน
                        </span>
                      </div>
                    ) : (
                      <div 
                        onClick={() => {
                          audio.playSelect();
                          if (dialogueIndex < endingDialogue.length - 1) {
                            setDialogueIndex(dialogueIndex + 1);
                          } else {
                            setEndingState('stats');
                          }
                        }}
                        className="cursor-pointer select-none"
                      >
                        {/* Speaker Name Tag */}
                        <div className="absolute -top-3.5 left-5 px-3 py-1 bg-gradient-to-r from-emerald-500 to-teal-400 rounded-lg text-stone-950 font-bold text-xs shadow-md">
                          {endingDialogue[dialogueIndex]?.speaker === 'player' ? 'ผู้กล้าผีตาโขน (คุณ)' : 'ผู้อาวุโสด่านซ้าย'}
                        </div>

                        {/* Speech Content */}
                        <div className="mt-1 h-16 flex items-center">
                          <p className="text-stone-100 text-sm leading-relaxed tracking-wide font-sans text-left">
                            {endingDialogue[dialogueIndex]?.text}
                          </p>
                        </div>

                        {/* Interactive prompt */}
                        <div className="flex justify-between items-center mt-3 text-[10px] text-stone-500 border-t border-zinc-900 pt-2.5">
                          <span className="flex items-center gap-1">
                            💬 บทสนทนาที่ {dialogueIndex + 1} / {endingDialogue.length}
                          </span>
                          <span className="animate-pulse flex items-center gap-1 text-emerald-400 font-bold">
                            คลิกเพื่ออ่านต่อ (NEXT) ➔
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              ) : (
                /* Finish Screen Layout with Stats and Back to Title */
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="text-center space-y-6 max-w-lg z-10"
                >
                  <div className="w-20 h-20 bg-gradient-to-tr from-emerald-400 via-teal-500 to-green-500 rounded-full flex items-center justify-center mx-auto text-5xl shadow-[0_0_40px_rgba(16,185,129,0.7)] animate-bounce">
                    🌀
                  </div>
                  
                  <div className="space-y-1">
                    <h3 
                      className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-green-400 tracking-tight"
                      style={{ fontFamily: "'Kanit', sans-serif" }}
                    >
                      FINISH
                    </h3>
                    <p className="text-xs uppercase tracking-widest text-emerald-400 font-bold">
                      ภารกิจผู้พิทักษ์เสร็จสมบูรณ์ร้อยเปอร์เซ็นต์
                    </p>
                  </div>

                  <p className="text-xs text-stone-300 leading-relaxed font-sans px-4">
                    คุณได้ช่วยสยบ <strong>ราชันวิญญาณป่า (Spirit Emperor)</strong> ปัดเป่าไอมืดโลหิต และนำความสงบสุขกลับคืนสู่พระธาตุศรีสองรักสมเกียรติผู้พากเพียร!
                    <br /><br />
                    เสียงกลองและเสียงกระดิ่ง "หมากกะแหล่ง" ดังกังวานทั่วคุ้งแม่น้ำโขง ประเพณีอันทรงคุณค่าได้รับการสืบทอดต่อไปอย่างงดงามตราบชั่วนิรันดร์!
                  </p>

                  {/* Ending Stats Table */}
                  <div className="bg-zinc-900/90 border border-emerald-500/20 rounded-2xl p-5 flex justify-around items-center shadow-inner">
                    <div>
                      <div className="text-[9px] text-stone-500 uppercase tracking-widest mb-1">คะแนนสะสมสุดท้าย</div>
                      <div className="text-2xl font-mono font-bold text-amber-500">{score} แต้ม</div>
                    </div>
                    <div className="h-10 w-px bg-zinc-800" />
                    <div>
                      <div className="text-[9px] text-stone-500 uppercase tracking-widest mb-1">เกียรติยศผู้พิทักษ์</div>
                      <div className="text-xs font-sans font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-md border border-emerald-900/50">
                        ผู้พิชิตพงไพรมหาจักรพรรดิ 👑
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-2">
                    <button
                      id="btn-retry-ending"
                      onClick={handleRestartLevel}
                      className="w-full sm:w-auto py-2.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 font-bold text-stone-950 text-xs cursor-pointer hover:scale-103 active:scale-98 transition-all font-sans flex items-center justify-center space-x-2"
                    >
                      <RotateCcw className="w-4 h-4 stroke-[3px]" />
                      <span>ผจญภัยอีกครั้ง (REPLAY)</span>
                    </button>
                    <button
                      id="btn-back-menu-ending"
                      onClick={handleReturnToMenu}
                      className="w-full sm:w-auto py-2.5 px-6 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-stone-200 text-xs cursor-pointer transition-all font-sans flex items-center justify-center space-x-2"
                    >
                      <Home className="w-4 h-4" />
                      <span>กลับสู่หน้าแรก (RETURN TO TITLE)</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Game Over Screen Overlay */}
        <AnimatePresence>
          {activeScreen === 'GAMEOVER' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 bg-black/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-40"
            >
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.15 }}
                className="text-center space-y-4 max-w-md"
              >
                <div className="w-16 h-16 bg-red-950/40 border border-red-500/20 rounded-full flex items-center justify-center mx-auto text-3xl">
                  👻
                </div>
                
                <h3 
                  className="text-3xl font-extrabold text-red-500"
                  style={{ fontFamily: "'Kanit', sans-serif" }}
                >
                  หน้ากากพลังสะกดสูญสลาย!
                </h3>

                <p className="text-xs text-stone-400 font-sans leading-relaxed">
                  คุณต้านทานความซุกซนของดวงวิญญาณป่าไม้ไหว ทว่าศรัทธาและความรื่นเริงของชาวอำเภอด่านซ้ายยังต้องการผีตาโขนผู้พิทักษ์เช่นคุณเสมอ! กลับขึ้นมาสู้ร่วมกันอีกครั้งเถอะ!
                </p>

                {/* Score Stats */}
                <div className="bg-zinc-900/90 border border-red-500/10 rounded-xl p-4 flex justify-around items-center">
                  <div>
                    <div className="text-[9px] text-stone-500 uppercase tracking-widest">แต้มทำได้</div>
                    <div className="text-xl font-mono font-bold text-red-400">{score} แต้ม</div>
                  </div>
                  <div className="h-8 w-px bg-zinc-800" />
                  <div>
                    <div className="text-[9px] text-stone-500 uppercase tracking-widest">กระดิ่งที่รวมได้</div>
                    <div className="text-xl font-mono font-bold text-amber-500">{bellsCollected} ชิ้น</div>
                  </div>
                </div>

                <div className="flex justify-center space-x-4 pt-2">
                  <button
                    id="btn-retry-lose"
                    onClick={handleRestartLevel}
                    className="py-2.5 px-6 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 font-bold text-stone-950 text-sm cursor-pointer hover:scale-103 active:scale-98 transition-all font-sans flex items-center space-x-2"
                  >
                    <RotateCcw className="w-4 h-4 stroke-[3px]" />
                    <span>ลองอีกครั้ง (RETRY)</span>
                  </button>
                  <button
                    id="btn-back-menu-lose"
                    onClick={handleReturnToMenu}
                    className="py-2.5 px-6 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-stone-200 text-sm cursor-pointer transition-all font-sans flex items-center space-x-2"
                  >
                    <Home className="w-4 h-4" />
                    <span>กลับสู่หน้าแรก (HOME)</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Underbar Pause Controls */}
      <div className="w-full max-w-4xl flex justify-between items-center text-xs text-stone-500 mt-3 z-10 font-sans">
        <p className="flex items-center"><Sparkles className="w-3.5 h-3.5 mr-1 text-[#f97316]" /> ร่วมรักษาพิธีกรรมผีตาโขนอันยิ่งใหญ่</p>
        <button
          onClick={() => {
            audio.playSelect();
            setIsPaused((p) => !p);
          }}
          className="text-stone-300 hover:text-white bg-zinc-950 border border-zinc-900 px-4 py-2 rounded-xl font-semibold cursor-pointer active:scale-95 transition-all hover:border-[#f97316]/50"
        >
          {isPaused ? 'เริ่มเล่นต่อ' : 'พักการเล่น (PAUSE)'}
        </button>
      </div>

    </div>
  );
}
