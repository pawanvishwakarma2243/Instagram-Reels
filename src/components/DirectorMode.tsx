import React, { useState } from 'react';
import { ReelScene, ReelSettings } from '../types';
import { Sparkles, Film, ArrowRight, Loader, Terminal, HelpCircle, Eye } from 'lucide-react';

interface DirectorModeProps {
  scenes: ReelScene[];
  settings: ReelSettings;
  onUpdateScenes: (newScenes: ReelScene[]) => void;
}

export default function DirectorMode({ scenes, settings, onUpdateScenes }: DirectorModeProps) {
  const [customIdea, setCustomIdea] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [showPrompts, setShowPrompts] = useState<Record<number, boolean>>({});

  const handleAiGenerate = async () => {
    setIsGenerating(true);
    setGenerationError(null);
    try {
      const response = await fetch("/api/reel/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dinoName: settings.dinoName,
          breed: settings.breed,
          backpackColor: settings.backpackColor,
          customIdea: customIdea
        })
      });
      const data = await response.json();
      if (data.success && data.scenes) {
        onUpdateScenes(data.scenes);
        setCustomIdea("");
      } else {
        setGenerationError(data.error || "Failed to generate custom script. Check the backend log.");
      }
    } catch (err: any) {
      console.error(err);
      setGenerationError("Server unreachable. Make sure the backend development server is running.");
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePrompt = (id: number) => {
    setShowPrompts(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="bg-[#0f172a]/80 backdrop-blur-md rounded-2xl p-5 border border-white/10 shadow-xl space-y-6 text-slate-100" id="director-panel">
      {/* Panel Title */}
      <div className="flex items-center gap-2">
        <Film className="w-5 h-5 text-[#f97316]" />
        <h3 className="font-display font-medium text-white tracking-tight text-base">
          Cinematic Director Board
        </h3>
      </div>

      {/* AI Writer Section */}
      <div className="bg-slate-950/80 rounded-xl p-4 border border-[#f97316]/20 space-y-3 shadow-inner">
        <div className="flex items-center gap-1.5 text-white font-semibold text-xs">
          <Sparkles className="w-4 h-4 text-[#f97316]" />
          <span>AI Scriptwriter (Powered by Gemini)</span>
        </div>
        
        <p className="text-[11px] text-slate-400 leading-relaxed">
          Re-write the entire 90-second adventure! Instruct the AI to add crazy subplots, funny teacher dialog, custom sound effects, or new dinosaur friends.
        </p>

        <textarea
          value={customIdea}
          onChange={(e) => setCustomIdea(e.target.value)}
          placeholder="E.g., Make the teacher dinosaur super sleepy, and add a butterfly chasing Pip in the background!"
          className="w-full h-20 p-2.5 rounded-xl border border-white/10 bg-slate-900 text-white font-sans text-xs focus:outline-none focus:ring-2 focus:ring-[#f97316] focus:border-transparent transition-all placeholder:text-slate-500"
          disabled={isGenerating}
        />

        {generationError && (
          <div className="p-2.5 rounded-lg bg-red-500/10 text-red-300 font-mono text-[10px] border border-red-500/20 leading-normal">
            <strong>Error:</strong> {generationError}
          </div>
        )}

        <button
          onClick={handleAiGenerate}
          disabled={isGenerating || !customIdea.trim()}
          id="btn-ai-generate"
          className="w-full flex items-center justify-center gap-2 bg-[#f97316] hover:bg-[#ea580c] text-white font-sans text-xs font-semibold py-2.5 px-4 rounded-xl shadow-[0_0_15px_rgba(249,115,22,0.3)] active:scale-98 disabled:opacity-50 disabled:active:scale-100 cursor-pointer transition-all"
        >
          {isGenerating ? (
            <>
              <Loader className="w-3.5 h-3.5 animate-spin" />
              <span>Weaving Storytelling Magic...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              <span>Re-write Script with Gemini AI</span>
            </>
          )}
        </button>
      </div>

      {/* 9-Scene Storyboard Pipeline */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Reel Storyboard Blueprint
          </label>
          <span className="font-mono text-[9px] text-[#f97316] bg-[#f97316]/10 border border-[#f97316]/20 px-2 py-0.5 rounded-full font-semibold">
            90s Timeline (9 Scenes)
          </span>
        </div>

        <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1 select-none">
          {scenes.map((scene, idx) => (
            <div 
              key={scene.id} 
              id={`storyboard-card-${scene.id}`}
              className="group border border-white/5 rounded-xl p-3.5 bg-slate-950 hover:border-[#f97316]/30 hover:shadow-lg hover:shadow-orange-500/5 transition-all text-left"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[10px] font-bold text-[#f97316] bg-[#f97316]/10 px-2 py-0.5 rounded-md">
                  #{scene.id} • {scene.timeStart}s - {scene.timeEnd}s
                </span>
                <span className="font-sans text-[10px] font-medium text-slate-400 italic">
                  {scene.audioAction.toUpperCase()} SFX
                </span>
              </div>

              {/* Title & Description */}
              <h4 className="font-sans font-semibold text-white text-xs tracking-tight group-hover:text-[#f97316] transition-colors">
                {scene.title}
              </h4>
              <p className="font-sans text-[11px] text-slate-400 mt-1 leading-relaxed">
                {scene.description}
              </p>

              {/* Subtitles Preview */}
              <div className="mt-2.5 p-2 bg-slate-900 rounded-lg border border-white/5">
                <div className="text-[9px] text-[#f97316] font-bold uppercase tracking-wider mb-1">Subtitles Caption:</div>
                <p className="font-sans text-[10px] text-slate-200 italic font-medium leading-relaxed">
                  "{scene.caption}"
                </p>
              </div>

              {/* Toggle prompts / raw details */}
              <button
                onClick={() => togglePrompt(scene.id)}
                id={`toggle-prompt-${scene.id}`}
                className="mt-2.5 flex items-center gap-1 text-[10px] text-[#f97316] hover:text-[#ea580c] font-semibold cursor-pointer transition-colors"
              >
                <Terminal className="w-3 h-3" />
                <span>{showPrompts[scene.id] ? 'Hide' : 'Show'} Pixar Prompt & Script Blueprint</span>
              </button>

              {showPrompts[scene.id] && (
                <div className="mt-2 p-2.5 rounded-lg bg-slate-900 text-slate-300 font-mono text-[9px] border border-white/5 space-y-2 leading-normal">
                  <div>
                    <span className="text-yellow-400">📽️ 3D Image Generator Prompt:</span>
                    <p className="mt-0.5 text-slate-400 leading-normal font-sans text-[10px]">
                      {scene.visualPrompt}
                    </p>
                  </div>
                  <div>
                    <span className="text-cyan-400">🎙️ Narrator Audio line:</span>
                    <p className="mt-0.5 text-slate-400 leading-normal font-sans text-[10px]">
                      "{scene.narratorLine}"
                    </p>
                  </div>
                  <div>
                    <span className="text-emerald-400">🔊 Action effect:</span>
                    <p className="mt-0.5 text-slate-400">
                      "{scene.soundEffect}" (Triggers synth wave code)
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
