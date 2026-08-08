import React, { useState } from 'react';
import { X, Volume2, Languages, Check, HelpCircle, Smartphone, Sliders, RefreshCw, AlertCircle } from 'lucide-react';
import { SpeechVoiceOption, VoiceSettings } from '../types';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  voices: SpeechVoiceOption[];
  voiceSettings: VoiceSettings;
  onUpdateSettings: (newSettings: Partial<VoiceSettings>) => void;
  onRefreshVoices: () => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  onClose,
  voices,
  voiceSettings,
  onUpdateSettings,
  onRefreshVoices,
}) => {
  const [testStatus, setTestStatus] = useState<string | null>(null);

  if (!isOpen) return null;

  const tamilVoices = voices.filter((v) => v.isTamil);
  const englishVoices = voices.filter((v) => v.isEnglish);
  const otherVoices = voices.filter((v) => !v.isTamil && !v.isEnglish);

  const handleTestVoice = (lang: 'ta' | 'en') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();

    const sampleText =
      lang === 'ta'
        ? 'வணக்கம்! இது ஆண்ட்ராய்டு தமிழ் உரை வாசிப்பு குரல் பரிசோதனை.'
        : 'Hello! This is a test of the Android English text to speech engine.';

    const utterance = new SpeechSynthesisUtterance(sampleText);
    utterance.rate = voiceSettings.rate;
    utterance.pitch = voiceSettings.pitch;
    utterance.volume = voiceSettings.volume;

    const targetVoiceURI =
      lang === 'ta' ? voiceSettings.tamilVoiceURI : voiceSettings.englishVoiceURI;

    if (targetVoiceURI) {
      const allSysVoices = window.speechSynthesis.getVoices();
      const match = allSysVoices.find((v) => v.voiceURI === targetVoiceURI);
      if (match) utterance.voice = match;
    } else {
      utterance.lang = lang === 'ta' ? 'ta-IN' : 'en-US';
    }

    utterance.onstart = () => setTestStatus(`Testing ${lang === 'ta' ? 'Tamil' : 'English'} voice...`);
    utterance.onend = () => setTestStatus(null);
    utterance.onerror = () => setTestStatus('Speech synthesis test completed.');

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-2xl max-w-xl w-full p-6 shadow-xl space-y-6 relative max-h-[90vh] overflow-y-auto text-[#2D2D2D]">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center">
              <Languages className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#2D2D2D]">Android TTS Voice Engine</h3>
              <p className="text-xs text-gray-500">Configure Tamil and English Voice Voices</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-black hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Voice Selection Sections */}
        <div className="space-y-5">
          {/* Tamil Voice Selector */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-emerald-800 flex items-center gap-1.5">
                <span>தமிழ் Voice Engine (ta-IN)</span>
              </label>
              <button
                onClick={() => handleTestVoice('ta')}
                className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 text-xs font-medium rounded-lg transition-all flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Test Tamil Voice</span>
              </button>
            </div>

            {tamilVoices.length > 0 ? (
              <select
                value={voiceSettings.tamilVoiceURI || ''}
                onChange={(e) => onUpdateSettings({ tamilVoiceURI: e.target.value || null })}
                className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-[#2D2D2D] text-sm focus:outline-none focus:border-blue-500"
              >
                <option value="">-- Auto Match Tamil Voice --</option>
                {tamilVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            ) : (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-amber-800">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                  <span>No Installed Tamil Voice Detected in Browser</span>
                </div>
                <p>
                  The system will fall back to default speech synthesis or browser Tamil voice models. See instructions below to enable native Google Tamil TTS on Android!
                </p>
              </div>
            )}
          </div>

          {/* English Voice Selector */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold text-blue-900 flex items-center gap-1.5">
                <span>English Voice Engine (en-US / en-IN)</span>
              </label>
              <button
                onClick={() => handleTestVoice('en')}
                className="px-2.5 py-1 bg-blue-50 text-blue-800 border border-blue-200 hover:bg-blue-100 text-xs font-medium rounded-lg transition-all flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                <span>Test English Voice</span>
              </button>
            </div>

            <select
              value={voiceSettings.englishVoiceURI || ''}
              onChange={(e) => onUpdateSettings({ englishVoiceURI: e.target.value || null })}
              className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-[#2D2D2D] text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="">-- Auto Match English Voice --</option>
              {englishVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          {/* Sliders: Pitch & Rate */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-4">
            <div className="flex items-center gap-2 text-[#2D2D2D] text-sm font-semibold">
              <Sliders className="w-4 h-4 text-blue-600" />
              <span>Voice Pitch & Modulation</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Pitch (சுருதி)</span>
                  <span className="font-mono text-blue-600 font-bold">{voiceSettings.pitch}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.1"
                  value={voiceSettings.pitch}
                  onChange={(e) => onUpdateSettings({ pitch: parseFloat(e.target.value) })}
                  className="w-full accent-blue-600 bg-gray-200 rounded-lg h-1.5 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Speed (வேகம்)</span>
                  <span className="font-mono text-blue-600 font-bold">{voiceSettings.rate}x</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="2.5"
                  step="0.1"
                  value={voiceSettings.rate}
                  onChange={(e) => onUpdateSettings({ rate: parseFloat(e.target.value) })}
                  className="w-full accent-blue-600 bg-gray-200 rounded-lg h-1.5 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Android Native Tamil Setup Guide */}
          <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-blue-900">
              <Smartphone className="w-4 h-4 text-blue-600 shrink-0" />
              <span>How to Enable Tamil TTS on Android Devices:</span>
            </div>
            <ol className="list-decimal list-inside space-y-1 text-gray-700 leading-relaxed pl-1">
              <li>Open Android phone <strong>Settings</strong></li>
              <li>Go to <strong>System & Languages</strong> → <strong>Text-to-speech output</strong></li>
              <li>Select <strong>Google Speech Services</strong> as Preferred Engine</li>
              <li>Tap the Settings gear icon → <strong>Install Voice Data</strong> → Select <strong>Tamil (தமிழ்)</strong></li>
            </ol>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 pt-4">
          <button
            onClick={onRefreshVoices}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-black transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reload Installed System Voices ({voices.length})</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 bg-[#2D2D2D] hover:bg-black text-white font-medium text-xs rounded-xl transition-all shadow-sm cursor-pointer"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
