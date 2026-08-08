import React, { useState } from 'react';
import { X, Sparkles, Languages, Loader2, Play, Check, ArrowRight, RefreshCw } from 'lucide-react';
import { ArticleItem } from '../types';

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  article: ArticleItem;
  onApplyNewArticleText: (newTitle: string, newContent: string) => void;
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  isOpen,
  onClose,
  article,
  onApplyNewArticleText,
}) => {
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'summarize' | 'translate'>('summarize');
  const [resultText, setResultText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSummarize = async () => {
    setLoading(true);
    setError(null);
    setResultText(null);

    try {
      const res = await fetch('/api/gemini-summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: article.content,
          lang: article.lang,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate AI summary.');

      setResultText(data.summary);
    } catch (err: any) {
      setError(err.message || 'Error executing AI action.');
    } finally {
      setLoading(false);
    }
  };

  const handleTranslate = async (targetLang: 'ta' | 'en') => {
    setLoading(true);
    setError(null);
    setResultText(null);

    try {
      const res = await fetch('/api/gemini-translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: article.content,
          targetLang,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to translate article.');

      setResultText(data.translatedText);
    } catch (err: any) {
      setError(err.message || 'Error executing AI translation.');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadIntoReader = () => {
    if (!resultText) return;
    const prefix = activeTab === 'summarize' ? '[AI Summary] ' : '[AI Translation] ';
    onApplyNewArticleText(prefix + article.title, resultText);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-gray-200 rounded-2xl max-w-xl w-full p-6 shadow-xl space-y-5 relative max-h-[90vh] overflow-y-auto text-[#2D2D2D]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-[#2D2D2D]">Gemini AI Article Assistant</h3>
              <p className="text-xs text-gray-500">Summarize & Translate for TTS Engine</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-black hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Tabs */}
        <div className="flex bg-gray-100 p-1 rounded-xl border border-gray-200">
          <button
            onClick={() => {
              setActiveTab('summarize');
              setResultText(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'summarize'
                ? 'bg-[#2D2D2D] text-white shadow-sm'
                : 'text-gray-600 hover:text-black'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Summarize (சுருக்கம்)</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('translate');
              setResultText(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'translate'
                ? 'bg-[#2D2D2D] text-white shadow-sm'
                : 'text-gray-600 hover:text-black'
            }`}
          >
            <Languages className="w-3.5 h-3.5" />
            <span>AI Translate (மொழிபெயர்ப்பு)</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="space-y-4">
          {activeTab === 'summarize' && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
              <p className="text-xs text-gray-600">
                Generate 3-5 concise bullet points in {article.lang === 'ta' ? 'Tamil' : 'English'} for quick reading out loud.
              </p>
              <button
                onClick={handleSummarize}
                disabled={loading}
                className="w-full py-2.5 bg-[#2D2D2D] hover:bg-black disabled:opacity-50 text-white font-medium text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Summarizing Article...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-purple-300" />
                    <span>Generate AI Summary</span>
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'translate' && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
              <p className="text-xs text-gray-600">
                Translate current article into Tamil or English for Speech Synthesis:
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleTranslate('ta')}
                  disabled={loading}
                  className="py-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Languages className="w-4 h-4 text-emerald-600" />
                  <span>Translate to தமிழ்</span>
                </button>
                <button
                  onClick={() => handleTranslate('en')}
                  disabled={loading}
                  className="py-2.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-900 font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Languages className="w-4 h-4 text-blue-600" />
                  <span>Translate to English</span>
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
              {error}
            </div>
          )}

          {/* Result Area */}
          {resultText && (
            <div className="bg-gray-50 p-4 rounded-xl border border-purple-200 space-y-3">
              <div className="flex items-center justify-between text-xs text-purple-900 font-bold border-b border-gray-200 pb-2">
                <span>AI Output Result:</span>
                <span className="text-[10px] text-gray-500 font-mono">
                  {resultText.split(/\s+/).length} words
                </span>
              </div>
              <p className="text-xs text-[#2D2D2D] leading-relaxed whitespace-pre-line max-h-48 overflow-y-auto">
                {resultText}
              </p>
              <button
                onClick={handleLoadIntoReader}
                className="w-full py-2.5 bg-[#2D2D2D] hover:bg-black text-white font-semibold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Load into TTS Engine & Read Out Loud</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
