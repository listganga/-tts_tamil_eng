import React from 'react';
import {
  Play,
  Pause,
  Square,
  RotateCcw,
  RotateCw,
  FastForward,
  Settings,
  Languages,
  Moon,
  Volume2,
  VolumeX,
  Gauge,
  ChevronUp,
} from 'lucide-react';
import { PlaybackState, SpeechVoiceOption } from '../types';

interface TtsControlsProps {
  playbackState: PlaybackState;
  activeSentenceIndex: number;
  totalSentences: number;
  currentLanguage: 'ta' | 'en';
  activeVoice: SpeechVoiceOption | null;
  onPlayPause: () => void;
  onStop: () => void;
  onPrevSentence: () => void;
  onNextSentence: () => void;
  onChangeSpeed: (speed: number) => void;
  onSetSleepTimer: (minutes: number | null) => void;
  onOpenVoiceSettings: () => void;
}

export const TtsControls: React.FC<TtsControlsProps> = ({
  playbackState,
  activeSentenceIndex,
  totalSentences,
  currentLanguage,
  activeVoice,
  onPlayPause,
  onStop,
  onPrevSentence,
  onNextSentence,
  onChangeSpeed,
  onSetSleepTimer,
  onOpenVoiceSettings,
}) => {
  const speedOptions = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 2.5];
  const progressPercent =
    totalSentences > 0 ? Math.min(100, Math.round(((activeSentenceIndex + 1) / totalSentences) * 100)) : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#2D2D2D] text-white border-t border-gray-800 shadow-xl backdrop-blur-xl">
      {/* Progress Bar Top Edge */}
      <div className="w-full bg-gray-800 h-1 relative overflow-hidden">
        <div
          className="bg-blue-500 h-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-3 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left Side: Voice & Progress Status */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <button
            onClick={onOpenVoiceSettings}
            className="flex items-center gap-2 bg-[#222222] border border-gray-700 hover:border-gray-600 px-3 py-1.5 rounded-xl transition-all text-xs cursor-pointer group"
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                currentLanguage === 'ta' ? 'bg-emerald-400 animate-pulse' : 'bg-blue-400 animate-pulse'
              }`}
            />
            <div className="text-left">
              <div className="font-semibold text-gray-200 group-hover:text-white transition-colors flex items-center gap-1">
                <span>{currentLanguage === 'ta' ? 'தமிழ் Engine' : 'English Engine'}</span>
                <Languages className="w-3 h-3 text-gray-400" />
              </div>
              <div className="text-[10px] text-gray-400 truncate max-w-[140px]">
                {activeVoice ? activeVoice.name : 'System Default Engine'}
              </div>
            </div>
          </button>

          <div className="text-right md:text-left text-xs font-mono text-gray-400">
            <div>
              Sentence <span className="text-blue-400 font-bold">{totalSentences > 0 ? activeSentenceIndex + 1 : 0}</span> / {totalSentences}
            </div>
            <div className="text-[10px] text-gray-400">{progressPercent}% completed</div>
          </div>
        </div>

        {/* Center: Main Media Controls */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Skip Back Sentence */}
          <button
            onClick={onPrevSentence}
            disabled={activeSentenceIndex <= 0}
            className="p-2.5 rounded-full bg-gray-800 hover:bg-gray-700 disabled:opacity-30 border border-gray-700 text-gray-300 hover:text-white transition-all cursor-pointer"
            title="Previous Sentence"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Main Play/Pause Button */}
          <button
            onClick={onPlayPause}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-md cursor-pointer ${
              playbackState.isPlaying
                ? 'bg-amber-500 hover:bg-amber-400 text-[#2D2D2D]'
                : 'bg-white hover:bg-gray-100 text-[#2D2D2D]'
            }`}
            title={playbackState.isPlaying ? 'Pause Speech' : 'Play / Resume Speech'}
          >
            {playbackState.isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current ml-0.5 text-[#2D2D2D]" />
            )}
          </button>

          {/* Stop Button */}
          <button
            onClick={onStop}
            className="p-2.5 rounded-full bg-gray-800 hover:bg-red-900/60 text-gray-300 hover:text-red-300 border border-gray-700 transition-all cursor-pointer"
            title="Stop Speech"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>

          {/* Skip Next Sentence */}
          <button
            onClick={onNextSentence}
            disabled={activeSentenceIndex >= totalSentences - 1}
            className="p-2.5 rounded-full bg-gray-800 hover:bg-gray-700 disabled:opacity-30 border border-gray-700 text-gray-300 hover:text-white transition-all cursor-pointer"
            title="Next Sentence"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>

        {/* Right Side: Speed & Sleep Timer Controls */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          {/* Speed Selector Dropdown */}
          <div className="flex items-center gap-1 bg-[#222222] border border-gray-700 rounded-xl px-2.5 py-1 text-xs">
            <Gauge className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <select
              value={playbackState.speechRate}
              onChange={(e) => onChangeSpeed(parseFloat(e.target.value))}
              className="bg-transparent text-gray-200 font-semibold focus:outline-none cursor-pointer text-xs"
            >
              {speedOptions.map((s) => (
                <option key={s} value={s} className="bg-[#2D2D2D] text-white">
                  {s}x Speed
                </option>
              ))}
            </select>
          </div>

          {/* Sleep Timer */}
          <div className="flex items-center gap-1 bg-[#222222] border border-gray-700 rounded-xl px-2.5 py-1 text-xs">
            <Moon
              className={`w-3.5 h-3.5 ${
                playbackState.sleepTimerMinutes ? 'text-amber-400 animate-pulse' : 'text-gray-400'
              }`}
            />
            <select
              value={playbackState.sleepTimerMinutes || ''}
              onChange={(e) =>
                onSetSleepTimer(e.target.value ? parseInt(e.target.value, 10) : null)
              }
              className="bg-transparent text-gray-300 focus:outline-none cursor-pointer text-xs"
            >
              <option value="" className="bg-[#2D2D2D] text-gray-300">
                Timer Off
              </option>
              <option value="15" className="bg-[#2D2D2D] text-gray-300">
                15 min
              </option>
              <option value="30" className="bg-[#2D2D2D] text-gray-300">
                30 min
              </option>
              <option value="45" className="bg-[#2D2D2D] text-gray-300">
                45 min
              </option>
              <option value="60" className="bg-[#2D2D2D] text-gray-300">
                60 min
              </option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
};
