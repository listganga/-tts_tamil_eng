import React, { useState } from 'react';
import { Type, Play, Sparkles, Languages, Check, BookOpen } from 'lucide-react';
import { ArticleItem } from '../types';
import { isTamilText, SAMPLE_ARTICLES } from '../lib/ttsEngine';

interface DirectTextInputProps {
  onTextLoaded: (article: ArticleItem) => void;
}

export const DirectTextInput: React.FC<DirectTextInputProps> = ({ onTextLoaded }) => {
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');

  const tamilQuickPhrases = [
    'வணக்கம்! தமிழ் உரை வாசிப்பு சேவைக்கு நல்வரவு.',
    'ஆண்ட்ராய்டு இயங்குதளத்தின் தமிழ் பேச்சு இயந்திரம் தயாராக உள்ளது.',
    'இந்த செயலி மூலம் செய்திகள் மற்றும் கட்டுரைகளை உரக்கக் கேட்கலாம்.',
  ];

  const handleStartReading = () => {
    if (!text.trim()) return;

    const rawParagraphs = text
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    const paragraphs = rawParagraphs.length > 0 ? rawParagraphs : [text.trim()];
    const isTamil = isTamilText(text);

    const articleTitle =
      title.trim() ||
      (isTamil ? 'தமிழ் உரை ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Custom Note ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));

    const article: ArticleItem = {
      id: 'text-' + Date.now(),
      title: articleTitle,
      content: text.trim(),
      paragraphs,
      lang: isTamil ? 'ta' : 'en',
      wordCount: text.trim().split(/\s+/).length,
      dateAdded: Date.now(),
    };

    onTextLoaded(article);
  };

  const loadSample = (sampleId: string) => {
    const found = SAMPLE_ARTICLES.find((a) => a.id === sampleId);
    if (found) {
      const article: ArticleItem = {
        ...found,
        id: 'sample-' + Date.now(),
        dateAdded: Date.now(),
      };
      onTextLoaded(article);
    }
  };

  const isTamilDetected = text.length > 0 && isTamilText(text);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[#2D2D2D] font-semibold text-sm">
          <Type className="w-4 h-4 text-purple-600" />
          <span>Type or Paste Text (நேரடி உரை தட்டச்சு)</span>
        </div>

        {text.length > 0 && (
          <span
            className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
              isTamilDetected
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-blue-50 text-blue-800 border border-blue-200'
            }`}
          >
            {isTamilDetected ? 'தமிழ் Detected' : 'English Detected'}
          </span>
        )}
      </div>

      <div className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Document Title (Optional / தலைப்பு)..."
          className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-[#2D2D2D] placeholder-gray-400 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
        />

        <div className="relative">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste any Tamil or English text here to read out loud... (தமிழ் அல்லது ஆங்கில உரையை இங்கே ஒட்டவும்)"
            rows={5}
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-[#2D2D2D] placeholder-gray-400 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all resize-y font-sans leading-relaxed"
          />
          <div className="absolute bottom-3 right-3 text-[11px] text-gray-400 font-mono">
            {text.length} chars | {text.trim() ? text.trim().split(/\s+/).length : 0} words
          </div>
        </div>

        {/* Tamil Quick Phrases */}
        <div className="pt-1">
          <p className="text-xs text-gray-500 mb-1.5 flex items-center gap-1 font-medium">
            <Languages className="w-3.5 h-3.5 text-emerald-600" />
            <span>Quick Tamil Phrases for Voice Test (சோதனை வாக்கியங்கள்):</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {tamilQuickPhrases.map((phrase, idx) => (
              <button
                key={idx}
                onClick={() => setText((prev) => (prev ? prev + ' ' + phrase : phrase))}
                className="text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-800 px-2.5 py-1 rounded-lg transition-all text-left cursor-pointer"
              >
                + "{phrase.slice(0, 24)}..."
              </button>
            ))}
          </div>
        </div>

        {/* Submit & Sample Article Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-gray-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-blue-600" /> Load Sample:
            </span>
            <button
              onClick={() => loadSample('sample-ta-1')}
              className="text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-lg transition-all cursor-pointer font-medium"
            >
              தமிழ் சான்று
            </button>
            <button
              onClick={() => loadSample('sample-en-1')}
              className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 px-2.5 py-1 rounded-lg transition-all cursor-pointer font-medium"
            >
              English Article
            </button>
            <button
              onClick={() => loadSample('sample-mixed-1')}
              className="text-xs bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 px-2.5 py-1 rounded-lg transition-all cursor-pointer font-medium"
            >
              Bilingual (இருமொழி)
            </button>
          </div>

          <button
            onClick={handleStartReading}
            disabled={!text.trim()}
            className="px-5 py-2.5 bg-[#2D2D2D] hover:bg-black disabled:opacity-40 text-white font-medium text-sm rounded-xl transition-all shadow-sm flex items-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Start Reading (வாசிக்கத் தொடங்கு)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
