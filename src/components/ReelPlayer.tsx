import React, { useState, useEffect, useRef } from 'react';
import { ReelScene, ReelSettings } from '../types';
import DinoVector from './DinoVector';
import { playSfx, startBgm, stopBgm } from '../utils/sound';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, 
  Heart, MessageCircle, Send, Music, Sparkles, Smile, RefreshCw, Trophy
} from 'lucide-react';

interface ReelPlayerProps {
  scenes: ReelScene[];
  settings: ReelSettings;
  onUpdateSettings: (settings: ReelSettings) => void;
}

export default function ReelPlayer({ scenes, settings, onUpdateSettings }: ReelPlayerProps) {
  const [currentSceneIdx, setCurrentSceneIdx] = useState(0);
  const [sceneTime, setSceneTime] = useState(0); // 0 to 10 seconds within current scene
  const [totalTime, setTotalTime] = useState(0); // 0 to 90 seconds overall
  const [likesCount, setLikesCount] = useState(1284);
  const [hasLiked, setHasLiked] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  
  // Interactive Scene States
  const [scene2Clicks, setScene2Clicks] = useState(0);
  const [scene3Rub, setScene3Rub] = useState(0);
  const [isSneezing, setIsSneezing] = useState(false);
  const [scene4Splashes, setScene4Splashes] = useState<number[]>([]); // splash coordinates
  const [hasEatenChalk, setHasEatenChalk] = useState(false);
  const [boardDoodles, setBoardDoodles] = useState<{ x: number, y: number }[]>([]);
  const [isTeacherLaughing, setIsTeacherLaughing] = useState(false);
  const [hasAwardedMedal, setHasAwardedMedal] = useState(false);
  const [friendsHugging, setFriendsHugging] = useState<string[]>([]); // forest friends in hug

  // Paper physics for Scene 3
  const [flyingPapers, setFlyingPapers] = useState<{ id: number; x: number; y: number; r: number; dx: number; dy: number }[]>([]);

  // Speech synthesis ref
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const activeScene = scenes[currentSceneIdx] || scenes[0];

  // Global playback ticking effect
  useEffect(() => {
    let interval: any = null;

    if (settings.isPlaying) {
      interval = setInterval(() => {
        setTotalTime((prev) => {
          let next = prev + 0.1;
          if (next >= 90) {
            next = 0; // Loop reel
            resetInteractions();
          }
          return parseFloat(next.toFixed(1));
        });
      }, 100);
    } else {
      clearInterval(interval);
    }

    return () => clearInterval(interval);
  }, [settings.isPlaying]);

  // Synchronize currentSceneIdx and sceneTime based on totalTime
  useEffect(() => {
    const sceneIdx = Math.floor(totalTime / 10);
    const cappedIdx = Math.min(sceneIdx, scenes.length - 1);
    
    if (cappedIdx !== currentSceneIdx) {
      setCurrentSceneIdx(cappedIdx);
      // Trigger voiceover when scene changes
      triggerVoiceover(scenes[cappedIdx]?.narratorLine);
      // Automatically trigger baseline SFX of scene
      playSfx(scenes[cappedIdx]?.audioAction);
    }

    const localTime = totalTime % 10;
    setSceneTime(parseFloat(localTime.toFixed(1)));
  }, [totalTime, currentSceneIdx, scenes]);

  // Play/Stop BGM based on state
  useEffect(() => {
    if (settings.isPlaying && !settings.isMuted) {
      startBgm(settings.musicGenre);
    } else {
      stopBgm();
    }
  }, [settings.isPlaying, settings.isMuted, settings.musicGenre]);

  // Handle flying papers physics frame loop
  useEffect(() => {
    if (isSneezing) {
      let animationFrameId: number;
      const updatePhysics = () => {
        setFlyingPapers((prev) => {
          return prev
            .map((paper) => ({
              ...paper,
              x: paper.x + paper.dx,
              y: paper.y + paper.dy,
              r: paper.r + 5,
              dy: paper.dy + 0.15 // Gravity pull
            }))
            .filter((paper) => paper.y < 500 && paper.x > -50 && paper.x < 350);
        });
        animationFrameId = requestAnimationFrame(updatePhysics);
      };
      animationFrameId = requestAnimationFrame(updatePhysics);
      return () => cancelAnimationFrame(animationFrameId);
    } else {
      setFlyingPapers([]);
    }
  }, [isSneezing]);

  // Voiceover generator using SpeechSynthesis
  const triggerVoiceover = (text: string) => {
    if (settings.isMuted) return;
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel(); // Stop current speech
        const utterance = new SpeechSynthesisUtterance(text);
        
        // Find a cute voice
        const voices = window.speechSynthesis.getVoices();
        const childVoice = voices.find(v => v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('child') || v.name.toLowerCase().includes('samantha'));
        if (childVoice) {
          utterance.voice = childVoice;
        }

        utterance.rate = 1.05; // Slightly faster for cute reels feel
        utterance.pitch = 1.25; // Higher pitch
        speechUtteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      }
    } catch (err) {
      console.warn("Speech Synthesis failed:", err);
    }
  };

  const handlePlayPause = () => {
    const nextState = !settings.isPlaying;
    onUpdateSettings({ ...settings, isPlaying: nextState });
    playSfx('chirp');

    // Speech context resume if playing
    if (nextState) {
      triggerVoiceover(activeScene?.narratorLine);
    } else {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  };

  const handleMuteToggle = () => {
    const nextState = !settings.isMuted;
    onUpdateSettings({ ...settings, isMuted: nextState });
    if (nextState) {
      stopBgm();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } else {
      startBgm(settings.musicGenre);
      triggerVoiceover(activeScene?.narratorLine);
    }
  };

  const handleSkipNext = () => {
    setTotalTime((prev) => {
      const next = Math.min(prev + 10 - (prev % 10), 89.9);
      return parseFloat(next.toFixed(1));
    });
    playSfx('squeak');
  };

  const handleSkipPrev = () => {
    setTotalTime((prev) => {
      const currentSection = Math.floor(prev / 10);
      let next = (currentSection - 1) * 10;
      if (prev % 10 > 2) next = currentSection * 10; // rewind current scene
      next = Math.max(next, 0);
      return parseFloat(next.toFixed(1));
    });
    playSfx('squeak');
  };

  const resetInteractions = () => {
    setScene2Clicks(0);
    setScene3Rub(0);
    setIsSneezing(false);
    setScene4Splashes([]);
    setHasEatenChalk(false);
    setBoardDoodles([]);
    setIsTeacherLaughing(false);
    setHasAwardedMedal(false);
    setFriendsHugging([]);
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Specific interactions
  const handleScene1Interact = () => {
    playSfx('chirp');
  };

  const handleScene2Interact = () => {
    if (scene2Clicks >= 5) return;
    playSfx('squeak');
    setScene2Clicks(prev => {
      const next = prev + 1;
      if (next >= 5) {
        setTimeout(() => playSfx('win'), 200);
      }
      return next;
    });
  };

  const handleScene3Interact = () => {
    if (isSneezing) return;
    playSfx('draw'); // rubbing squeak
    setScene3Rub(prev => {
      const next = prev + 10;
      if (next >= 100) {
        setIsSneezing(true);
        playSfx('sneeze');
        // Spawn 20 papers flying from center
        const papers = Array.from({ length: 22 }).map((_, i) => ({
          id: i,
          x: 130 + Math.random() * 40,
          y: 200 + Math.random() * 30,
          r: Math.random() * 360,
          dx: (Math.random() - 0.5) * 12,
          dy: -5 - Math.random() * 12
        }));
        setFlyingPapers(papers);
        setTimeout(() => {
          setIsSneezing(false);
          setScene3Rub(0);
        }, 3500);
      }
      return next;
    });
  };

  const handleScene4Interact = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    playSfx('splash');
    setScene4Splashes(prev => [...prev, x]);
    // clear splash shortly after
    setTimeout(() => {
      setScene4Splashes(prev => prev.slice(1));
    }, 1500);
  };

  const handleScene5Interact = () => {
    if (hasEatenChalk) return;
    playSfx('crunch');
    setHasEatenChalk(true);
    setTimeout(() => {
      playSfx('squeak');
    }, 1200);
  };

  const handleScene6Interact = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    playSfx('draw');
    setBoardDoodles(prev => [...prev, { x, y }]);
  };

  const handleScene7Interact = () => {
    setIsTeacherLaughing(true);
    playSfx('laugh');
    setTimeout(() => {
      setIsTeacherLaughing(false);
    }, 2000);
  };

  const handleScene8Interact = () => {
    if (hasAwardedMedal) return;
    playSfx('win');
    setHasAwardedMedal(true);
  };

  const handleScene9Interact = (name: string) => {
    if (friendsHugging.includes(name)) return;
    playSfx('hug');
    setFriendsHugging(prev => [...prev, name]);
  };

  // Caption Styling Generator
  const getCaptionClass = () => {
    switch (settings.captionStyle) {
      case 'tiktok':
        return 'font-sans font-extrabold text-yellow-300 text-base drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] tracking-wide bg-black/40 py-2 px-3 rounded-lg text-center leading-snug select-none';
      case 'comic':
        return 'font-mono font-bold text-slate-900 bg-white border-3 border-black p-3 rounded-2xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] text-center text-xs tracking-tight relative select-none';
      case 'neon':
        return 'font-sans font-semibold text-rose-300 text-sm tracking-wider text-center drop-shadow-[0_0_12px_rgba(244,63,94,0.9)] uppercase select-none';
      default:
        // Instagram
        return 'font-sans text-white text-xs text-center drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] leading-relaxed max-w-[90%] mx-auto font-medium select-none';
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* Phone Body with glowing bezel */}
      <div 
        id="phone-wrapper"
        className="relative w-[340px] h-[600px] rounded-[42px] border-[10px] border-slate-800 shadow-[0_0_50px_rgba(249,115,22,0.15)] ring-4 ring-[#f97316]/10 overflow-hidden bg-black select-none flex flex-col justify-between"
      >
        {/* Mock Dynamic Island / Camera Notch */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-24 h-4 bg-black rounded-full z-30 border border-white/5 flex items-center justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-slate-900 absolute right-3" />
        </div>

        {/* Dynamic Canvas Area (9:16 vertical stream) */}
        <div className="absolute inset-0 w-full h-full flex flex-col justify-between p-4 pb-14 overflow-hidden z-0">
          {/* Background atmosphere seeds */}
          <div className="absolute inset-0 bg-cover bg-center transition-all duration-1000 select-none z-0"
            style={{ 
              backgroundImage: `url('${activeScene?.imageUrl}')`,
              filter: 'brightness(0.35) contrast(1.1) saturate(1.15)'
            }}
          />

          {/* Overlay Jungle Foliage SVGs for depth */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-emerald-950/40 to-transparent pointer-events-none z-10 select-none" />
          <svg className="absolute top-2 left-2 w-20 h-20 fill-emerald-800/30 blur-[1px] pointer-events-none z-10 select-none">
            <path d="M0,0 Q30,60 80,40 Q40,80 0,60 Z" />
          </svg>
          <svg className="absolute bottom-16 right-2 w-28 h-28 fill-emerald-700/25 blur-[1px] pointer-events-none z-10 select-none">
            <path d="M100,100 Q40,20 10,70 Q70,90 100,100 Z" />
          </svg>

          {/* Ticker segments at the top */}
          <div className="relative z-20 flex gap-1.5 w-full mt-4 px-1">
            {Array.from({ length: 9 }).map((_, i) => {
              const isActive = currentSceneIdx === i;
              const isPast = currentSceneIdx > i;
              let fillWidth = '0%';
              if (isPast) fillWidth = '100%';
              if (isActive) fillWidth = `${(sceneTime / 10) * 100}%`;

              return (
                <div key={i} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-75 ${isActive || isPast ? 'bg-[#f97316]' : 'bg-white'}`} 
                    style={{ width: fillWidth }}
                  />
                </div>
              );
            })}
          </div>

          {/* Upper Info Row (Jungle School Live) */}
          <div className="relative z-20 flex items-center justify-between px-1.5 mt-2">
            <div className="flex items-center gap-1 bg-black/25 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" />
              <span className="font-mono text-[9px] font-bold text-white uppercase tracking-wider">Jungle Reel Live</span>
            </div>
            <div className="font-mono text-[10px] font-bold text-white/90 bg-black/20 px-2 py-0.5 rounded-full">
              {formatTime(totalTime)} / 1:30
            </div>
          </div>

          {/* Central Interactive Animation Screen */}
          <div className="relative flex-1 w-full my-4 flex flex-col items-center justify-center z-10">
            {/* Interactive prompts floating */}
            <div className="absolute top-2 text-center select-none z-30">
              <div className="bg-indigo-900/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-indigo-400/40 text-[10px] font-sans font-bold text-indigo-100 flex items-center gap-1.5 shadow-md animate-bounce">
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                <span>{activeScene?.interactivePrompt}</span>
              </div>
            </div>

            {/* Animation Scene Stages */}
            <div className="w-full h-full flex items-center justify-center relative">
              <AnimatePresence mode="wait">
                {/* Dynamic elements corresponding to each scene */}
                {currentSceneIdx === 0 && (
                  <motion.div 
                    key="stage-1"
                    className="absolute inset-0 flex items-center justify-center cursor-pointer"
                    onClick={handleScene1Interact}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                  >
                    {/* Tiny dirt path */}
                    <div className="absolute bottom-16 w-44 h-4 bg-amber-900/20 rounded-full blur-xs" />
                    {/* Dino */}
                    <DinoVector breed={settings.breed} backpackColor={settings.backpackColor} action="chirp" />
                  </motion.div>
                )}

                {currentSceneIdx === 1 && (
                  <motion.div 
                    key="stage-2"
                    className="absolute inset-0 flex flex-col items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Squeezing Classroom Door overlay */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                      {/* Left Door Frame */}
                      <div className="absolute left-6 w-14 h-64 bg-amber-800 border-r-4 border-slate-950 rounded-lg shadow-md" />
                      {/* Right Door Frame */}
                      <div className="absolute right-6 w-14 h-64 bg-amber-800 border-l-4 border-slate-950 rounded-lg shadow-md" />
                      {/* Top Frame */}
                      <div className="absolute top-24 left-6 right-6 h-10 bg-amber-900 border-b-4 border-slate-950 rounded-t-lg" />
                    </div>

                    <div className="scale-90 relative">
                      <DinoVector 
                        breed={settings.breed} 
                        backpackColor={settings.backpackColor} 
                        action={scene2Clicks >= 5 ? "idle" : "squeak"} 
                      />
                    </div>

                    {/* Squeeze Click Game */}
                    <div className="absolute bottom-4 z-30">
                      {scene2Clicks < 5 ? (
                        <button
                          onClick={handleScene2Interact}
                          id="btn-interact-door"
                          className="bg-rose-500 hover:bg-rose-600 text-white font-sans font-bold text-xs px-4 py-2 rounded-full shadow-lg active:scale-95 cursor-pointer flex items-center gap-1 border border-rose-300"
                        >
                          <span>💥 SQUEEZE HIM! ({scene2Clicks}/5)</span>
                        </button>
                      ) : (
                        <div className="bg-emerald-500 text-white font-bold font-sans text-[10px] px-3.5 py-1 rounded-full shadow-md">
                          🎉 {activeScene?.interactiveSuccess}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {currentSceneIdx === 2 && (
                  <motion.div 
                    key="stage-3"
                    className="absolute inset-0 flex items-center justify-center"
                    onClick={handleScene3Interact}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Rub charging meter */}
                    <DinoVector breed={settings.breed} backpackColor={settings.backpackColor} action={isSneezing ? "sneeze" : "idle"} />

                    {/* Flying papers particle system */}
                    {flyingPapers.map((p) => (
                      <motion.div
                        key={p.id}
                        className="absolute w-8 h-10 bg-white/90 border border-slate-300 rounded-sm shadow-xs flex items-center justify-center text-[5px] text-slate-400 font-mono"
                        style={{
                          left: p.x,
                          top: p.y,
                          rotate: `${p.r}deg`
                        }}
                      >
                        A+
                      </motion.div>
                    ))}

                    <div className="absolute bottom-4 z-30 flex flex-col items-center gap-1">
                      {scene3Rub < 100 && !isSneezing ? (
                        <div className="w-24 h-2 bg-slate-200/55 rounded-full overflow-hidden border border-white/20">
                          <div className="h-full bg-purple-500 transition-all" style={{ width: `${scene3Rub}%` }} />
                        </div>
                      ) : (
                        <div className="bg-purple-600 text-white font-bold font-sans text-[10px] px-3 py-1 rounded-full shadow-md animate-pulse">
                          🍃 ACHOOO! Flying Papers!
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {currentSceneIdx === 3 && (
                  <motion.div 
                    key="stage-4"
                    className="absolute inset-0 flex items-center justify-center cursor-pointer"
                    onClick={handleScene4Interact}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Bowl on bottom */}
                    <div className="absolute bottom-16 w-24 h-12 bg-sky-900 border-t-4 border-sky-400 rounded-b-xl shadow-inner flex items-center justify-center">
                      <span className="text-[10px] text-sky-100 font-bold uppercase tracking-wider">Water</span>
                    </div>

                    <DinoVector breed={settings.breed} backpackColor={settings.backpackColor} action="splash" />

                    {/* Water waves splash ripple rendering */}
                    {scene4Splashes.map((x, idx) => (
                      <motion.div
                        key={idx}
                        className="absolute rounded-full border-4 border-sky-400/80 bg-sky-300/40 pointer-events-none z-30"
                        style={{ left: x - 50, top: 220, width: 100, height: 100 }}
                        initial={{ scale: 0.1, opacity: 1 }}
                        animate={{ scale: 2.2, opacity: 0 }}
                        transition={{ duration: 1.2 }}
                      />
                    ))}
                  </motion.div>
                )}

                {currentSceneIdx === 4 && (
                  <motion.div 
                    key="stage-5"
                    className="absolute inset-0 flex flex-col items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <DinoVector breed={settings.breed} backpackColor={settings.backpackColor} action={hasEatenChalk ? "crunch" : "idle"} />

                    {/* Floating chalk on desk */}
                    {!hasEatenChalk ? (
                      <motion.button
                        onClick={handleScene5Interact}
                        id="btn-chalk"
                        className="absolute bottom-12 bg-white text-slate-800 font-mono text-[9px] font-bold py-1.5 px-3 rounded-full border-2 border-slate-900 shadow-md active:scale-95 flex items-center gap-1 cursor-pointer"
                        animate={{ y: [0, -5, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <span>🖍️ Feed Chalk</span>
                      </motion.button>
                    ) : (
                      <div className="absolute bottom-12 bg-amber-500 text-white font-sans font-bold text-[9px] px-3.5 py-1 rounded-full shadow-md">
                        😖 Yuck! Bitter chalkboard chalk!
                      </div>
                    )}
                  </motion.div>
                )}

                {currentSceneIdx === 5 && (
                  <motion.div 
                    key="stage-6"
                    className="absolute inset-0 flex flex-col items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Chalkboard background */}
                    <div 
                      className="absolute inset-x-4 top-14 h-48 bg-emerald-950 border-6 border-amber-900 rounded-lg shadow-inner cursor-crosshair z-20 overflow-hidden"
                      onClick={handleScene6Interact}
                    >
                      <div className="absolute top-2 left-2 font-mono text-[9px] text-emerald-300 opacity-60">BLACKBOARD - Tap to Draw</div>
                      
                      {/* Dino sketch */}
                      {boardDoodles.length === 0 && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-30 select-none">
                          <Smile className="w-10 h-10 text-white" />
                          <span className="font-sans text-[10px] text-white">Tap to doodle</span>
                        </div>
                      )}

                      {/* Render doodles */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        {boardDoodles.map((pt, i) => (
                          <circle key={i} cx={pt.x} cy={pt.y} r="2.5" fill="#FFFFFF" opacity="0.8" />
                        ))}
                      </svg>
                    </div>

                    <div className="scale-75 translate-y-16">
                      <DinoVector breed={settings.breed} backpackColor={settings.backpackColor} action="draw" />
                    </div>
                  </motion.div>
                )}

                {currentSceneIdx === 6 && (
                  <motion.div 
                    key="stage-7"
                    className="absolute inset-0 flex items-center justify-center cursor-pointer"
                    onClick={handleScene7Interact}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Tall Brachiosaurus Teacher Dinosaur */}
                    <motion.svg 
                      viewBox="0 0 100 150" 
                      className="absolute left-2 top-10 w-24 h-44 drop-shadow-md pointer-events-auto"
                      animate={{ y: isTeacherLaughing ? [0, -10, 0, -10, 0] : [0, -3, 0] }}
                      transition={{ duration: isTeacherLaughing ? 0.6 : 3, repeat: Infinity }}
                    >
                      <path d="M 50,150 Q 30,140 30,110 L 30,50 Q 30,30 45,30 Q 60,30 60,110 Z" fill="#F43F5E" /> {/* neck & body */}
                      <circle cx="50" cy="30" r="14" fill="#F43F5E" /> {/* head */}
                      <circle cx="45" cy="26" r="3" fill="#FFFFFF" /> {/* eye */}
                      <circle cx="44.5" cy="25.5" r="1" fill="#000" />
                      {/* laughing open mouth */}
                      <path d={isTeacherLaughing ? "M 38,36 Q 48,48 56,36 Z" : "M 38,34 Q 46,38 54,34"} fill={isTeacherLaughing ? "#991B1B" : "none"} stroke="#000" strokeWidth="2.5" />
                      {/* glasses */}
                      <rect x="36" y="22" width="16" height="6" rx="2" fill="none" stroke="#FDE047" strokeWidth="2" />
                    </motion.svg>

                    <div className="scale-75 translate-x-14 translate-y-12">
                      <DinoVector breed={settings.breed} backpackColor={settings.backpackColor} action={isTeacherLaughing ? "laugh" : "idle"} />
                    </div>
                  </motion.div>
                )}

                {currentSceneIdx === 7 && (
                  <motion.div 
                    key="stage-8"
                    className="absolute inset-0 flex flex-col items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <DinoVector breed={settings.breed} backpackColor={settings.backpackColor} action={hasAwardedMedal ? "win" : "idle"} />

                    {/* Medal overlay button */}
                    {!hasAwardedMedal ? (
                      <motion.button
                        onClick={handleScene8Interact}
                        id="btn-medal"
                        className="absolute bottom-12 bg-amber-400 hover:bg-amber-500 text-amber-950 font-sans font-bold text-xs py-2 px-4 rounded-full border-2 border-amber-900 shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer"
                        animate={{ scale: [1, 1.08, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      >
                        <Trophy className="w-4 h-4" />
                        <span>Award Gold Leaf Medal!</span>
                      </motion.button>
                    ) : (
                      <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute top-16 bg-emerald-500 text-white font-bold font-sans text-xs px-4 py-2 rounded-full shadow-lg flex items-center gap-1 border border-emerald-300"
                      >
                        🥇 Kindness Hero Pip!
                      </motion.div>
                    )}
                  </motion.div>
                )}

                {currentSceneIdx === 8 && (
                  <motion.div 
                    key="stage-9"
                    className="absolute inset-0 flex items-center justify-center"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {/* Cute Dino centerpiece */}
                    <DinoVector breed={settings.breed} backpackColor={settings.backpackColor} action="hug" />

                    {/* Sloth, monkey, bird appearing on click */}
                    <div className="absolute inset-0 pointer-events-auto">
                      {/* Monkey icon */}
                      <button 
                        onClick={() => handleScene9Interact('monkey')}
                        id="hug-monkey"
                        className={`absolute left-4 top-28 bg-amber-100 p-2.5 rounded-full border border-amber-300 shadow-md text-xl active:scale-90 transition-all cursor-pointer ${
                          friendsHugging.includes('monkey') ? 'translate-x-16 translate-y-16 scale-110 rotate-12 ring-2 ring-rose-400' : 'animate-bounce'
                        }`}
                      >
                        🐒
                      </button>

                      {/* Sloth icon */}
                      <button 
                        onClick={() => handleScene9Interact('sloth')}
                        id="hug-sloth"
                        className={`absolute right-4 top-24 bg-orange-100 p-2.5 rounded-full border border-orange-300 shadow-md text-xl active:scale-90 transition-all cursor-pointer ${
                          friendsHugging.includes('sloth') ? '-translate-x-16 translate-y-16 scale-110 -rotate-12 ring-2 ring-rose-400' : 'animate-pulse'
                        }`}
                      >
                        🦥
                      </button>

                      {/* Parrot icon */}
                      <button 
                        onClick={() => handleScene9Interact('parrot')}
                        id="hug-parrot"
                        className={`absolute left-10 bottom-14 bg-red-100 p-2.5 rounded-full border border-red-300 shadow-md text-xl active:scale-90 transition-all cursor-pointer ${
                          friendsHugging.includes('parrot') ? 'translate-x-12 -translate-y-16 scale-110 rotate-6 ring-2 ring-rose-400' : ''
                        }`}
                      >
                        🦜
                      </button>

                      {/* Koala icon */}
                      <button 
                        onClick={() => handleScene9Interact('koala')}
                        id="hug-koala"
                        className={`absolute right-10 bottom-14 bg-slate-100 p-2.5 rounded-full border border-slate-300 shadow-md text-xl active:scale-90 transition-all cursor-pointer ${
                          friendsHugging.includes('koala') ? '-translate-x-12 -translate-y-16 scale-110 -rotate-6 ring-2 ring-rose-400' : ''
                        }`}
                      >
                        🐨
                      </button>
                    </div>

                    {friendsHugging.length >= 4 && (
                      <div className="absolute bottom-4 bg-rose-500 text-white font-sans font-bold text-[10px] px-3.5 py-1.5 rounded-full shadow-lg border border-rose-300 animate-pulse">
                        💖 GROUP HUG COMPLETE! Best Day Ever! 🦖
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Subtitles Overlay Frame */}
          <div className="relative z-20 w-full mb-3 px-2 flex flex-col items-center justify-end h-20">
            <AnimatePresence mode="wait">
              <motion.div 
                key={currentSceneIdx}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -10, opacity: 0 }}
                className="w-full flex justify-center text-center"
              >
                <div className={getCaptionClass()}>
                  {activeScene?.caption.replace("Pip", settings.dinoName)}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Reels Side Panel (Heart, Comment, Share) */}
          <div className="absolute right-2 bottom-20 flex flex-col gap-4 items-center z-20">
            {/* Heart button */}
            <div className="flex flex-col items-center">
              <button 
                onClick={() => {
                  setHasLiked(!hasLiked);
                  setLikesCount(prev => hasLiked ? prev - 1 : prev + 1);
                  playSfx('win');
                }}
                id="btn-reel-like"
                className={`w-10 h-10 rounded-full flex items-center justify-center bg-black/40 backdrop-blur-md border border-white/10 text-white cursor-pointer hover:bg-black/60 transition-colors ${hasLiked ? 'text-rose-500 scale-110' : ''}`}
              >
                <Heart className={`w-5 h-5 ${hasLiked ? 'fill-rose-500 stroke-rose-500' : ''}`} />
              </button>
              <span className="font-sans text-[10px] font-bold text-white drop-shadow-md mt-1">
                {likesCount}
              </span>
            </div>

            {/* Comment button */}
            <div className="flex flex-col items-center">
              <button 
                onClick={() => {
                  setIsCommentsOpen(true);
                  playSfx('squeak');
                }}
                id="btn-reel-comments"
                className="w-10 h-10 rounded-full flex items-center justify-center bg-black/40 backdrop-blur-md border border-white/10 text-white cursor-pointer hover:bg-black/60 transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
              </button>
              <span className="font-sans text-[10px] font-bold text-white drop-shadow-md mt-1">
                48
              </span>
            </div>

            {/* Share button */}
            <button 
              onClick={() => {
                playSfx('chirp');
                alert(`Direct Link Shared to Clipboard!\n\nStory: ${settings.dinoName} going to school.`);
              }}
              id="btn-reel-share"
              className="w-10 h-10 rounded-full flex items-center justify-center bg-black/40 backdrop-blur-md border border-white/10 text-white cursor-pointer hover:bg-black/60 transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>

            {/* Rotating vinyl audio track */}
            <motion.div 
              className="w-8 h-8 rounded-full bg-slate-900 border-2 border-white/20 flex items-center justify-center text-[#f97316] mt-2 cursor-pointer shadow-md"
              animate={settings.isPlaying ? { rotate: 360 } : {}}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              onClick={() => playSfx('draw')}
            >
              <Music className="w-4 h-4" />
            </motion.div>
          </div>
        </div>

        {/* Bottom Playback Bar Controls */}
        <div className="relative z-20 h-14 bg-slate-950 px-4 flex items-center justify-between border-t border-white/10">
          <div className="flex items-center gap-2">
            <button
              onClick={handleSkipPrev}
              id="btn-prev-scene"
              className="p-2 text-slate-400 hover:text-white cursor-pointer hover:bg-slate-900 rounded-lg transition-colors"
              title="Previous Scene"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              onClick={handlePlayPause}
              id="btn-play-pause"
              className="w-8 h-8 rounded-full bg-[#f97316] hover:bg-[#ea580c] text-white flex items-center justify-center active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(249,115,22,0.4)] transition-all"
            >
              {settings.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white translate-x-[1px]" />}
            </button>

            <button
              onClick={handleSkipNext}
              id="btn-next-scene"
              className="p-2 text-slate-400 hover:text-white cursor-pointer hover:bg-slate-900 rounded-lg transition-colors"
              title="Next Scene"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          {/* Mute button & Reset */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                resetInteractions();
                setTotalTime(0);
                setCurrentSceneIdx(0);
                playSfx('win');
              }}
              id="btn-reset-reel"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg transition-colors cursor-pointer"
              title="Reset Reel"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={handleMuteToggle}
              id="btn-mute"
              className="p-2 text-slate-400 hover:text-white cursor-pointer hover:bg-slate-900 rounded-lg transition-colors"
              title={settings.isMuted ? "Unmute Sound" : "Mute Sound"}
            >
              {settings.isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Side comment sliding modal mock */}
      {isCommentsOpen && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-end sm:items-center justify-center p-4 backdrop-blur-xs">
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-slate-950 rounded-t-3xl sm:rounded-2xl w-full max-w-sm overflow-hidden border border-white/10 shadow-2xl flex flex-col h-[400px]"
          >
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <span className="font-display font-bold text-white text-sm">Classroom Chat (48 comments)</span>
              <button 
                onClick={() => setIsCommentsOpen(false)}
                className="text-slate-400 hover:text-white font-bold text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3 font-sans text-xs select-none">
              <div className="flex gap-2">
                <span className="text-xl">🦥</span>
                <div>
                  <span className="font-bold text-[#f97316]">Sid_Sloth</span>
                  <p className="text-slate-300 mt-0.5">That big sneeze blew my entire branch homework away! 🍃💨 Still love you Pip!</p>
                </div>
              </div>
              <div className="flex gap-2">
                <span className="text-xl">🐒</span>
                <div>
                  <span className="font-bold text-[#f97316]">Monty_Monkey</span>
                  <p className="text-slate-300 mt-0.5">Who teaches a dinosaur that chalk is a marshmallow? HAHAHA! 😂🦖</p>
                </div>
              </div>
              <div className="flex gap-2">
                <span className="text-xl">🦜</span>
                <div>
                  <span className="font-bold text-[#f97316]">Polly_Parrot</span>
                  <p className="text-slate-300 mt-0.5">The water splash was literally an olympic diving pool! We are all soaked! 💦🌊</p>
                </div>
              </div>
              <div className="flex gap-2">
                <span className="text-xl">🦕</span>
                <div>
                  <span className="font-bold text-emerald-400">Mr_Brachio_Teacher</span>
                  <p className="text-slate-300 mt-0.5">Highly proud of Pip. Silly accidents happen, but true kindness shines brightest. Gold leaf well deserved! 🥇🍃</p>
                </div>
              </div>
            </div>
            
            <div className="p-3 border-t border-white/10 bg-slate-900 flex gap-2">
              <input 
                type="text" 
                placeholder="Add a friendly classroom comment..."
                className="flex-1 bg-slate-950 border border-white/10 text-white rounded-full px-3 py-1.5 text-xs focus:outline-none placeholder:text-slate-500"
                disabled
              />
              <button className="bg-[#f97316] text-white font-sans text-[10px] font-bold px-3.5 py-1 rounded-full cursor-not-allowed opacity-80">Post</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
