import React, { useState, useEffect } from 'react';
import {
  Smartphone,
  Volume2,
  VolumeX,
  Languages,
  Clock,
  Sparkles,
  History,
  Settings,
  HelpCircle,
  Maximize2,
  Minimize2,
  Wifi,
  Battery,
} from 'lucide-react';
import { SpeechVoiceOption } from '../types';

interface AndroidHeaderProps {
  voices: SpeechVoiceOption[];
  tamilVoice: SpeechVoiceOption | null;
  englishVoice: SpeechVoiceOption | null;
  onOpenVoiceSettings: () => void;
  onOpenHistory: () => void;
  onOpenHelp: () => void;
  onOpenAi: () => void;
  isMobileView: boolean;
  setIsMobileView: (val: boolean) => void;
  hasArticle: boolean;
}

export const AndroidHeader: React.FC<AndroidHeaderProps> = ({
  voices,
  tamilVoice,
  englishVoice,
  onOpenVoiceSettings,
  onOpenHistory,
  onOpenHelp,
  onOpenAi,
  isMobileView,
  setIsMobileView,
  hasArticle,
}) => {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 30000);
    return () => clearInterval(interval);
  }, []);

  const hasTamilVoice = voices.some((v) => v.isTamil);

  return (
    <header className="w-full bg-[#2D2D2D] text-white sticky top-0 z-30 shadow-sm border-b border-gray-800">
      {/* Top System Bar */}
      <div className="bg-[#222222] px-4 py-1 flex items-center justify-between text-xs text-gray-400 border-b border-gray-800/80">
        <div className="flex items-center gap-2 font-mono">
          <span className="font-semibold text-gray-200">{currentTime || '10:00'}</span>
          <span className="text-[10px] bg-blue-950 text-blue-300 border border-blue-800/60 px-1.5 py-0.5 rounded font-sans font-medium">
            Android TTS Engine
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-[11px] text-gray-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>ta-IN / en-US</span>
          </div>
          <Wifi className="w-3.5 h-3.5 text-gray-400" />
          <div className="flex items-center gap-0.5 text-gray-300 font-mono text-[10px]">
            <Battery className="w-3.5 h-3.5 text-gray-400" />
            <span>98%</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-3">
        {/* Branding */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white text-[#2D2D2D] flex items-center justify-center font-bold shadow-md">
            <Volume2 className="w-5 h-5 text-[#2D2D2D]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-semibold text-white text-base md:text-lg tracking-tight">
                Vācak TTS
              </h1>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                தமிழ் & English
              </span>
            </div>
            <p className="text-xs text-gray-400 hidden sm:block">
              Android Built-In Text-To-Speech Reader
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {hasArticle && (
            <button
              onClick={onOpenAi}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-purple-900/60 text-purple-200 border border-purple-700/60 hover:bg-purple-800/80 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-300" />
              <span className="hidden md:inline">AI Assistant</span>
            </button>
          )}

          <button
            onClick={onOpenVoiceSettings}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              hasTamilVoice
                ? 'bg-gray-800/90 text-gray-200 border-gray-700 hover:bg-gray-700'
                : 'bg-amber-900/40 text-amber-200 border-amber-800 hover:bg-amber-800/60'
            }`}
          >
            <Languages className="w-3.5 h-3.5 text-blue-400" />
            <span className="hidden sm:inline">{tamilVoice ? 'தமிழ் Active' : 'Voices'}</span>
            <Settings className="w-3.5 h-3.5 text-gray-400" />
          </button>

          <button
            onClick={onOpenHistory}
            className="p-2 rounded-lg bg-gray-800/90 text-gray-300 hover:text-white border border-gray-700 hover:bg-gray-700 transition-colors cursor-pointer"
            title="Saved History"
          >
            <History className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenHelp}
            className="p-2 rounded-lg bg-gray-800/90 text-gray-300 hover:text-white border border-gray-700 hover:bg-gray-700 transition-colors cursor-pointer"
            title="Setup Guide"
          >
            <HelpCircle className="w-4 h-4 text-blue-400" />
          </button>

          <button
            onClick={() => setIsMobileView(!isMobileView)}
            className={`p-2 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
              isMobileView
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700'
            }`}
            title={isMobileView ? 'Desktop View' : 'Android Frame'}
          >
            <Smartphone className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
