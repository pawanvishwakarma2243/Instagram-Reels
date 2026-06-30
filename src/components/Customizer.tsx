import React from 'react';
import { DinoBreed, BackpackColor, CaptionStyle, MusicGenre, ReelSettings } from '../types';
import { Sparkles, Sliders, Music, AlignLeft, Info } from 'lucide-react';
import { startBgm, playSfx } from '../utils/sound';

interface CustomizerProps {
  settings: ReelSettings;
  onChangeSettings: (settings: ReelSettings) => void;
}

export default function Customizer({ settings, onChangeSettings }: CustomizerProps) {
  const breeds: { id: DinoBreed; label: string; emoji: string; desc: string }[] = [
    { id: 'Triceratops', label: 'Triceratops', emoji: '🦕', desc: 'Horned chubby pal' },
    { id: 'T-Rex', label: 'T-Rex', emoji: '🦖', desc: 'Tiny arms, big smile' },
    { id: 'Brachiosaurus', label: 'Brachiosaurus', emoji: '🦕', desc: 'Extremely long neck' },
    { id: 'Stegosaurus', label: 'Stegosaurus', emoji: '🛡️', desc: 'Spiky back plates' },
    { id: 'Velociraptor', label: 'Velociraptor', emoji: '🏃', desc: 'Super fast toddler' }
  ];

  const backpackColors: { id: BackpackColor; class: string; label: string }[] = [
    { id: 'Red', class: 'bg-red-500', label: 'Cherry Red' },
    { id: 'Green', class: 'bg-emerald-500', label: 'Jungle Green' },
    { id: 'Blue', class: 'bg-blue-500', label: 'Ocean Blue' },
    { id: 'Yellow', class: 'bg-amber-400', label: 'Dino Gold' },
    { id: 'Pink', class: 'bg-pink-500', label: 'Berry Pink' },
    { id: 'Purple', class: 'bg-purple-500', label: 'Plum Violet' }
  ];

  const musicGenres: { id: MusicGenre; label: string; icon: string; desc: string }[] = [
    { id: 'bouncy', label: 'Bouncy Jungle', icon: '🐾', desc: 'Cheerful nursery beat' },
    { id: 'cartoon', label: 'Silly Cartoon', icon: '🤡', desc: 'Funny sliding synth' },
    { id: 'orchestral', label: 'Pixar Epic', icon: '🎻', desc: 'Cinematic majestic Lydian' },
    { id: 'lofi', label: 'Playful Lofi', icon: '🎧', desc: 'Chilled forest vibes' }
  ];

  const captionStyles: { id: CaptionStyle; label: string; desc: string }[] = [
    { id: 'instagram', label: 'Classic Reel', desc: 'Standard white bottom captions with hashtags' },
    { id: 'tiktok', label: 'Kinetic Pop', desc: 'Animated yellow-highlighted center captions' },
    { id: 'comic', label: 'Bubble Comic', desc: 'Action bubble borders with heavy outlines' },
    { id: 'neon', label: 'Glowing Neon', desc: 'Slightly blurry retro-neon style labels' }
  ];

  const handleUpdate = (updates: Partial<ReelSettings>) => {
    const updated = { ...settings, ...updates };
    onChangeSettings(updated);

    // If music genre changed, update background music immediately
    if (updates.musicGenre && !updated.isMuted && updated.isPlaying) {
      startBgm(updates.musicGenre);
    }
  };

  return (
    <div className="bg-[#0f172a]/80 backdrop-blur-md rounded-2xl p-5 border border-white/10 shadow-xl space-y-6 text-slate-100" id="customizer-panel">
      {/* Title */}
      <div className="flex items-center gap-2">
        <Sliders className="w-5 h-5 text-[#f97316]" />
        <h3 className="font-display font-medium text-white tracking-tight text-base">
          Reel Director Customizer
        </h3>
      </div>

      {/* Dinosaur Name Input */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Baby Dino Name
        </label>
        <div className="relative">
          <input
            type="text"
            id="input-dino-name"
            value={settings.dinoName}
            onChange={(e) => handleUpdate({ dinoName: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl border border-white/10 bg-slate-950 text-white font-sans text-sm focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent transition-all"
            placeholder="E.g., Pip"
            maxLength={12}
          />
          <Sparkles className="absolute right-3 top-3 w-4 h-4 text-[#f97316] pointer-events-none" />
        </div>
      </div>

      {/* Dinosaur Breed Selection */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          Choose Breed
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {breeds.map((b) => (
            <button
              key={b.id}
              id={`select-breed-${b.id}`}
              onClick={() => {
                handleUpdate({ breed: b.id });
                playSfx('chirp');
              }}
              className={`flex items-center gap-2 p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                settings.breed === b.id
                  ? 'border-[#f97316] bg-[#f97316]/10 ring-1 ring-[#f97316] shadow-[0_0_10px_rgba(249,115,22,0.15)]'
                  : 'border-white/5 bg-slate-950 hover:border-white/10 hover:bg-slate-900'
              }`}
            >
              <span className="text-xl">{b.emoji}</span>
              <div className="truncate">
                <span className="font-sans text-xs font-semibold text-white block leading-tight">{b.label}</span>
                <span className="font-sans text-[9px] text-slate-400 block truncate">{b.desc}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Tiny Backpack Color Picker */}
      <div>
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
          School Bag Color
        </label>
        <div className="flex flex-wrap gap-2.5">
          {backpackColors.map((color) => (
            <button
              key={color.id}
              id={`color-bag-${color.id}`}
              onClick={() => {
                handleUpdate({ backpackColor: color.id });
                playSfx('squeak');
              }}
              title={color.label}
              className={`w-9 h-9 rounded-full ${color.class} relative cursor-pointer active:scale-95 transition-all flex items-center justify-center border-2 ${
                settings.backpackColor === color.id
                  ? 'border-[#f97316] scale-105 shadow-md'
                  : 'border-transparent hover:scale-102 hover:shadow-sm'
              }`}
            >
              {settings.backpackColor === color.id && (
                <span className="absolute w-2 h-2 rounded-full bg-white animate-ping" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Background Music Style */}
      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <Music className="w-4 h-4 text-[#f97316]" />
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Reel Music Style
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {musicGenres.map((m) => (
            <button
              key={m.id}
              id={`select-music-${m.id}`}
              onClick={() => handleUpdate({ musicGenre: m.id })}
              className={`flex flex-col p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                settings.musicGenre === m.id
                  ? 'border-[#f97316] bg-[#f97316]/10 ring-1 ring-[#f97316] shadow-sm'
                  : 'border-white/5 bg-slate-950 hover:border-white/10 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-1.5 mb-1">
                <span className="text-xs">{m.icon}</span>
                <span className="font-sans text-xs font-semibold text-white">{m.label}</span>
              </div>
              <span className="font-sans text-[9px] text-slate-400 block leading-tight">{m.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Subtitles & Captions Style */}
      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <AlignLeft className="w-4 h-4 text-[#f97316]" />
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Caption & Title Style
          </label>
        </div>
        <div className="grid grid-cols-1 gap-2">
          {captionStyles.map((style) => (
            <button
              key={style.id}
              id={`select-caption-${style.id}`}
              onClick={() => handleUpdate({ captionStyle: style.id })}
              className={`flex items-center justify-between p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                settings.captionStyle === style.id
                  ? 'border-[#f97316] bg-[#f97316]/10 ring-1 ring-[#f97316] shadow-sm'
                  : 'border-white/5 bg-slate-950 hover:border-white/10 hover:bg-slate-900'
              }`}
            >
              <div>
                <span className="font-sans text-xs font-semibold text-white block">{style.label}</span>
                <span className="font-sans text-[10px] text-slate-400 block">{style.desc}</span>
              </div>
              {settings.captionStyle === style.id && (
                <div className="w-2 h-2 rounded-full bg-[#f97316]" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Mini Tips */}
      <div className="flex gap-2 p-3 bg-slate-950 rounded-xl border border-[#f97316]/20">
        <Info className="w-4 h-4 text-[#f97316] shrink-0 mt-0.5" />
        <p className="text-[10px] text-slate-300 leading-relaxed font-sans">
          <strong>Tip:</strong> Background music is fully synthetic! Try clicking <strong>Play Reel</strong> on the simulated smartphone to hear it stream live.
        </p>
      </div>
    </div>
  );
}
