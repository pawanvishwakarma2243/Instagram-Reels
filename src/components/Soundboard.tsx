import React from 'react';
import { playSfx } from '../utils/sound';
import { Volume2, Music, Sparkles } from 'lucide-react';

interface SoundboardProps {
  onPlaySfx?: (type: string) => void;
}

export default function Soundboard({ onPlaySfx }: SoundboardProps) {
  const soundButtons = [
    { label: "Jungle Chirp", emoji: "🐦", type: "chirp", description: "Tropical birds", color: "from-green-400 to-emerald-500" },
    { label: "Dino Squeak", emoji: "🚪", type: "squeak", description: "Tight door squeeze", color: "from-blue-400 to-indigo-500" },
    { label: "Mega Sneeze", emoji: "🤧", type: "sneeze", description: "Blast of wind!", color: "from-purple-400 to-pink-500" },
    { label: "Big Splash", emoji: "💦", type: "splash", description: "Water wave!", color: "from-cyan-400 to-blue-500" },
    { label: "Chalk Chew", emoji: "🦷", type: "crunch", description: "Munch & crunch", color: "from-amber-400 to-orange-500" },
    { label: "Chalk Draw", emoji: "🖍️", type: "draw", description: "Squeaky doodle", color: "from-lime-400 to-green-500" },
    { label: "Class Laughter", emoji: "😂", type: "laugh", description: "Hysterical giggles", color: "from-yellow-400 to-amber-500" },
    { label: "Kindness Chime", emoji: "🥇", type: "win", description: "Award fanfare", color: "from-rose-400 to-red-500" },
    { label: "Group Hug", emoji: "🤗", type: "hug", description: "Sweet warm chord", color: "from-pink-400 to-purple-500" }
  ];

  const handleTrigger = (type: string) => {
    playSfx(type);
    if (onPlaySfx) onPlaySfx(type);
  };

  return (
    <div className="bg-[#0f172a]/80 backdrop-blur-md rounded-2xl p-5 border border-white/10 shadow-xl" id="soundboard-panel">
      <div className="flex items-center gap-2 mb-4">
        <Volume2 className="w-5 h-5 text-[#f97316]" />
        <h3 className="font-display font-medium text-white tracking-tight text-base">
          Interactive Soundboard
        </h3>
        <span className="ml-auto font-mono text-[10px] text-slate-300 bg-slate-950 px-2.5 py-0.5 rounded-full border border-white/10">
          Web Audio Synth
        </span>
      </div>
      
      <p className="text-xs text-slate-400 mb-4 leading-relaxed">
        Trigger live synthesized cartoon sound effects directly. These are synthesized inside your browser!
      </p>

      <div className="grid grid-cols-3 gap-2">
        {soundButtons.map((btn) => (
          <button
            key={btn.type}
            onClick={() => handleTrigger(btn.type)}
            id={`btn-sfx-${btn.type}`}
            className="group relative flex flex-col items-center justify-center p-3 rounded-xl border border-white/5 bg-slate-950 hover:bg-slate-900 hover:border-white/10 hover:shadow-md active:scale-95 transition-all text-center cursor-pointer overflow-hidden"
          >
            {/* Hover splash color */}
            <span className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            
            <span className="text-2xl mb-1 filter drop-shadow-sm group-hover:scale-110 transition-transform">
              {btn.emoji}
            </span>
            <span className="font-sans text-xs font-semibold text-white block truncate w-full">
              {btn.label}
            </span>
            <span className="font-sans text-[9px] text-slate-400 block truncate w-full mt-0.5">
              {btn.description}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
