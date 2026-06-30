import React, { useState } from 'react';
import { DEFAULT_SCENES } from './data/scenes';
import { ReelScene, ReelSettings } from './types';
import ReelPlayer from './components/ReelPlayer';
import Customizer from './components/Customizer';
import DirectorMode from './components/DirectorMode';
import Soundboard from './components/Soundboard';
import { playSfx } from './utils/sound';
import { 
  Sparkles, Sliders, Film, Volume2, HelpCircle, 
  Tv, BookOpen, MessageSquare, Instagram, Heart
} from 'lucide-react';

export default function App() {
  const [scenes, setScenes] = useState<ReelScene[]>(DEFAULT_SCENES);
  const [activeTab, setActiveTab] = useState<'customize' | 'director' | 'soundboard'>('customize');
  const [settings, setSettings] = useState<ReelSettings>({
    dinoName: "Pip",
    breed: "Triceratops",
    backpackColor: "Red",
    captionStyle: "instagram",
    musicGenre: "bouncy",
    isMuted: true, // Muted by default to respect browser autoplay policies
    isPlaying: false
  });

  const handleUpdateSettings = (newSettings: ReelSettings) => {
    setSettings(newSettings);
  };

  const handleUpdateScenes = (newScenes: ReelScene[]) => {
    setScenes(newScenes);
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 flex flex-col antialiased font-sans">
      {/* Decorative top ambient glow bar */}
      <div className="h-1 bg-gradient-to-r from-[#f97316] via-amber-500 to-indigo-500 w-full" />

      {/* Main Header in Immersive Theme */}
      <header className="bg-gradient-to-r from-[#020617] to-[#0f172a] border-b border-white/10 py-3.5 px-6 sticky top-0 z-40 backdrop-blur-md shadow-lg">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#f97316] rounded-xl flex items-center justify-center border border-white/15 shadow-[0_0_15px_rgba(249,115,22,0.35)]">
              <span className="text-xl">🦖</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display font-bold text-white tracking-tight text-lg">
                  Dino-Gen <span className="opacity-50 font-normal">/ Jungle School Reel</span>
                </h1>
                <span className="bg-slate-800 text-slate-300 font-mono font-bold text-[9px] px-2.5 py-0.5 rounded-full border border-white/10">
                  4K Vertical 9:16
                </span>
              </div>
              <p className="font-sans text-xs text-slate-400">
                Next-gen Pixar-style baby dinosaur narrative editor and sound sequencer
              </p>
            </div>
          </div>

          {/* Social Stats & Badges */}
          <div className="flex items-center gap-3 font-sans text-xs">
            <div className="hidden md:flex items-center gap-1.5 bg-[#f97316]/10 text-[#f97316] font-semibold px-3 py-1.5 rounded-lg border border-[#f97316]/20">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              <span>Gemini AI Render Engine Active</span>
            </div>
            
            <button 
              onClick={() => {
                playSfx('chirp');
                alert("Simulating project saves. All draft changes saved to your browser session.");
              }}
              className="bg-white/5 border border-white/10 hover:bg-white/10 text-xs text-slate-200 px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
            >
              Drafts
            </button>
            <button 
              onClick={() => {
                playSfx('win');
                alert("🦖 Initializing Pixar-style high-definition 4K rendering loop... estimated time 14m 22s. Let's make Pip famous!");
              }}
              className="bg-[#f97316] hover:bg-[#ea580c] text-white text-xs font-semibold px-4 py-1.5 rounded-lg shadow-[0_0_15px_rgba(249,115,22,0.4)] transition-all cursor-pointer active:scale-95"
            >
              Render & Export
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Sidebar Info Panel (3 columns on desktop) */}
        <section className="lg:col-span-3 flex flex-col gap-4">
          
          {/* Render Engine Status */}
          <div className="bg-[#0f172a]/80 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-lg" id="render-panel">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <h4 className="font-mono text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                Render Engine Info
              </h4>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </div>

            <div className="space-y-2.5 font-sans text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-[11px]">Quality Presets</span>
                <span className="font-mono text-[11px] font-bold text-[#f97316] bg-[#f97316]/10 px-2 py-0.5 rounded border border-[#f97316]/20">
                  Ultra (4K)
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-[11px]">Raytracing Physics</span>
                <span className="font-mono text-[11px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-0.5 rounded border border-emerald-400/20">
                  REALTIME ON
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-[11px]">Target Frame Rate</span>
                <span className="font-mono text-[11px] font-bold text-indigo-400">
                  60 FPS (Vsync)
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400 text-[11px]">Dynamic Soundboard</span>
                <span className="font-mono text-[11px] font-bold text-slate-300">
                  WebAudio Synth
                </span>
              </div>
            </div>
          </div>

          {/* Character Status Widget */}
          <div className="bg-[#0f172a]/80 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-lg">
            <div className="flex items-center justify-between mb-3 border-b border-white/10 pb-2">
              <h4 className="font-mono text-[10px] text-slate-400 uppercase tracking-widest font-bold">
                Character Model: {settings.dinoName}
              </h4>
              <span className="text-xs">🦕</span>
            </div>

            <div className="space-y-3 font-sans text-xs">
              <div>
                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                  <span>3D Expression Rig</span>
                  <span className="text-[#f97316] font-bold">92% Expressive</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-[#f97316]" style={{ width: '92%' }} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-[10px] pt-1">
                <div className="bg-white/5 border border-white/5 p-2 rounded-lg">
                  <span className="text-slate-400 block mb-0.5">Subsurface</span>
                  <strong className="text-slate-200">Silk Skin</strong>
                </div>
                <div className="bg-white/5 border border-white/5 p-2 rounded-lg">
                  <span className="text-slate-400 block mb-0.5">Breed Seed</span>
                  <strong className="text-indigo-300 truncate block">{settings.breed}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Overview of the story plot rules */}
          <div className="bg-slate-900/60 text-slate-300 rounded-2xl p-4 border border-white/10 shadow-xl relative overflow-hidden select-none">
            <div className="absolute right-0 top-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl" />
            
            <h3 className="font-sans font-bold text-white text-xs flex items-center gap-1.5 mb-3">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <span>Jungle School Plot Rules</span>
            </h3>

            <div className="space-y-2.5 font-sans text-[11px] leading-relaxed">
              <div className="bg-slate-950/40 p-2.5 rounded-lg border border-white/5">
                <span className="font-bold text-white block mb-0.5">🦖 The Hero {settings.dinoName}</span>
                <p className="text-slate-400">
                  Chubby {settings.breed} going to jungle school for the first time wearing a {settings.backpackColor} bag!
                </p>
              </div>

              <div className="bg-slate-950/40 p-2.5 rounded-lg border border-white/5">
                <span className="font-bold text-white block mb-0.5">🎭 Funny Obstacles</span>
                <p className="text-slate-400">
                  Squeezes through the door, paper-blasts classroom with a sneeze, denches everyone in water!
                </p>
              </div>

              <div className="bg-slate-950/40 p-2.5 rounded-lg border border-white/5">
                <span className="font-bold text-white block mb-0.5">🥇 Kindness Award</span>
                <p className="text-slate-400">
                  Chews bitter chalk, doodles on the chalkboard, and earns the legendary student badge!
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Middle column: Vertical Reel Player Simulator (Takes 4 columns on desktop) */}
        <section className="lg:col-span-4 flex flex-col items-center justify-center bg-[#0f172a]/80 backdrop-blur-md rounded-3xl p-5 border border-white/10 shadow-2xl" id="player-container">
          <div className="text-center mb-4 max-w-xs">
            <h2 className="font-display font-bold text-white text-sm tracking-tight">
              Reel Screenplay Previewer
            </h2>
            <p className="font-sans text-[11px] text-slate-400 mt-0.5 leading-normal">
              Click <strong>Play</strong> inside the controller to initiate real-time audio voiceover synthesis and interactive scene challenges!
            </p>
          </div>

          <ReelPlayer 
            scenes={scenes}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
          />
        </section>

        {/* Right column: Tabs controls & Dashboard (Takes 5 columns on desktop) */}
        <section className="lg:col-span-5 flex flex-col gap-5">
          {/* Tab buttons */}
          <div className="bg-slate-950/80 p-1 rounded-xl flex gap-1 border border-white/15 shadow-inner">
            <button
              onClick={() => { setActiveTab('customize'); playSfx('chirp'); }}
              id="tab-customize"
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg font-sans text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'customize'
                  ? 'bg-[#f97316] text-white shadow-[0_0_15px_rgba(249,115,22,0.35)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Customizer</span>
            </button>

            <button
              onClick={() => { setActiveTab('director'); playSfx('draw'); }}
              id="tab-director"
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg font-sans text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'director'
                  ? 'bg-[#f97316] text-white shadow-[0_0_15px_rgba(249,115,22,0.35)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>AI Director</span>
            </button>

            <button
              onClick={() => { setActiveTab('soundboard'); playSfx('win'); }}
              id="tab-soundboard"
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg font-sans text-xs font-semibold cursor-pointer transition-all ${
                activeTab === 'soundboard'
                  ? 'bg-[#f97316] text-white shadow-[0_0_15px_rgba(249,115,22,0.35)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Sound Pad</span>
            </button>
          </div>

          {/* Active Tab Component with simple entry animation */}
          <div className="transition-all duration-300">
            {activeTab === 'customize' && (
              <Customizer 
                settings={settings}
                onChangeSettings={handleUpdateSettings}
              />
            )}

            {activeTab === 'director' && (
              <DirectorMode 
                scenes={scenes}
                settings={settings}
                onUpdateScenes={handleUpdateScenes}
              />
            )}

            {activeTab === 'soundboard' && (
              <Soundboard 
                onPlaySfx={(type) => {
                  // Link to setting isPlaying to trigger active sound context easily
                  if (!settings.isPlaying) {
                    handleUpdateSettings({ ...settings, isPlaying: true });
                  }
                }}
              />
            )}
          </div>
        </section>
      </main>

      {/* Render Progress Timeline Footer matching Design HTML */}
      <footer className="bg-[#0f172a] border-t border-white/10 py-5 px-6 flex flex-col md:flex-row items-center gap-5 justify-between">
        <div className="display-flex flex-col gap-2 flex-1 w-full max-w-3xl">
          <div className="flex justify-between font-mono text-[10px] text-slate-400">
            <span>Render Phase Timeline Track: 0s</span>
            <span className="text-[#f97316] font-bold">Pip's 90-Second Reel Masterpiece</span>
            <span>Total: 90s</span>
          </div>
          <div className="h-6 bg-white/5 border border-white/10 rounded-lg relative overflow-hidden flex items-center">
            {/* Active scene rendering block simulator */}
            <div 
              className="absolute left-0 top-0 h-full bg-[#f97316]/15 border-r-2 border-[#f97316] transition-all"
              style={{ width: `${(scenes.findIndex((_, idx) => idx === scenes.length - 1) !== -1 ? (scenes.findIndex((_, idx) => idx === scenes.length - 1) / scenes.length) * 100 : 10)}%` }}
            />
            {/* Cute soundwave tick shapes */}
            <div className="flex items-center gap-1 px-4 w-full opacity-35">
              <div className="h-2 w-[3px] bg-slate-500 rounded-full" />
              <div className="h-4 w-[3px] bg-slate-500 rounded-full" />
              <div className="h-1 w-[3px] bg-slate-500 rounded-full" />
              <div className="h-3 w-[3px] bg-slate-500 rounded-full" />
              <div className="h-5 w-[3px] bg-[#f97316] rounded-full" />
              <div className="h-2 w-[3px] bg-slate-500 rounded-full" />
              <div className="h-3 w-[3px] bg-slate-500 rounded-full" />
              <div className="h-1 w-[3px] bg-[#f97316] rounded-full" />
              <div className="h-4 w-[3px] bg-slate-500 rounded-full" />
              <div className="h-2 w-[3px] bg-slate-500 rounded-full" />
              <div className="h-3 w-[3px] bg-slate-500 rounded-full" />
              <div className="h-5 w-[3px] bg-slate-500 rounded-full" />
              <div className="h-1 w-[3px] bg-[#f97316] rounded-full" />
              <div className="h-4 w-[3px] bg-slate-500 rounded-full" />
              <div className="h-2 w-[3px] bg-slate-500 rounded-full" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 self-end md:self-auto shrink-0">
          <div className="text-right">
            <div className="font-sans text-[11px] text-slate-400">Est. Render Time</div>
            <div className="font-mono text-base font-bold text-white tracking-tight">14m 22s</div>
          </div>
          <div className="w-11 h-11 rounded-full bg-slate-800 hover:bg-slate-700 transition-all border border-white/10 flex items-center justify-center text-base cursor-pointer shadow-md select-none"
            onClick={() => { playSfx('chirp'); alert("System Status: Ready\nNo frame rendering bottleneck found!"); }}
            title="System Settings"
          >
            ⚙️
          </div>
        </div>
      </footer>
    </div>
  );
}
