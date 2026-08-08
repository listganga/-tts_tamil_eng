import React, { useEffect, useRef } from 'react';
import {
  Volume2,
  Globe,
  FileText,
  Clock,
  Sparkles,
  Bookmark,
  Share2,
  Type,
  Maximize2,
  Languages,
  Check,
  Zap,
} from 'lucide-react';
import { ArticleItem, SentenceItem } from '../types';

interface TtsReaderViewProps {
  article: ArticleItem;
  sentences: SentenceItem[];
  currentSentenceGlobalIndex: number;
  isPlaying: boolean;
  onSentenceClick: (globalIndex: number) => void;
  fontSize: 'sm' | 'base' | 'lg' | 'xl' | '2xl';
  setFontSize: (size: 'sm' | 'base' | 'lg' | 'xl' | '2xl') => void;
  autoScroll: boolean;
  setAutoScroll: (val: boolean) => void;
  onOpenAi: () => void;
  onSaveBookmark: () => void;
  isBookmarked: boolean;
}

export const TtsReaderView: React.FC<TtsReaderViewProps> = ({
  article,
  sentences,
  currentSentenceGlobalIndex,
  isPlaying,
  onSentenceClick,
  fontSize,
  setFontSize,
  autoScroll,
  setAutoScroll,
  onOpenAi,
  onSaveBookmark,
  isBookmarked,
}) => {
  const activeSentenceRef = useRef<HTMLSpanElement | null>(null);

  // Auto-scroll active speaking sentence into middle of view
  useEffect(() => {
    if (autoScroll && activeSentenceRef.current && isPlaying) {
      activeSentenceRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentSentenceGlobalIndex, autoScroll, isPlaying]);

  // Group sentences by paragraph index
  const paragraphsWithSentences: SentenceItem[][] = [];
  sentences.forEach((s) => {
    if (!paragraphsWithSentences[s.paragraphIndex]) {
      paragraphsWithSentences[s.paragraphIndex] = [];
    }
    paragraphsWithSentences[s.paragraphIndex].push(s);
  });

  const fontClassMap = {
    sm: 'text-sm leading-relaxed',
    base: 'text-base leading-relaxed',
    lg: 'text-lg leading-loose',
    xl: 'text-xl leading-loose',
    '2xl': 'text-2xl leading-loose',
  };

  const estimatedReadTimeMin = Math.max(1, Math.ceil(article.wordCount / 140));

  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-[500px]">
      {/* Reader Header & Controls */}
      <div className="bg-gray-50/90 border-b border-gray-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20 backdrop-blur-md">
        {/* Source metadata */}
        <div className="flex items-center gap-2 min-w-0">
          {article.sourceUrl ? (
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-xs text-blue-600 hover:underline font-mono truncate"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>{article.domain || 'web article'}</span>
            </a>
          ) : article.fileName ? (
            <span className="flex items-center gap-1.5 text-xs text-gray-600 font-mono truncate">
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span>{article.fileName}</span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-xs text-gray-600 font-mono">
              <Type className="w-3.5 h-3.5 shrink-0" />
              <span>Custom Text</span>
            </span>
          )}

          <span className="text-gray-300">•</span>
          <span className="text-xs text-gray-600 font-medium">
            {article.lang === 'ta' ? 'தமிழ்' : article.lang === 'en' ? 'English' : 'இருமொழி'}
          </span>
          <span className="text-gray-300">•</span>
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <Clock className="w-3 h-3 text-gray-400" />
            {estimatedReadTimeMin} min read ({article.wordCount} words)
          </span>
        </div>

        {/* Reader View Customizers */}
        <div className="flex items-center gap-2">
          {/* AI Helper */}
          <button
            onClick={onOpenAi}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 transition-all cursor-pointer"
            title="AI Summarize or Translate Article"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
            <span>AI Tools</span>
          </button>

          {/* Bookmark */}
          <button
            onClick={onSaveBookmark}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              isBookmarked
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-white text-gray-500 hover:text-gray-800 border-gray-200'
            }`}
            title={isBookmarked ? 'Saved to Reading History' : 'Save to Reading History'}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current text-amber-600' : ''}`} />
          </button>

          {/* Font Size Buttons */}
          <div className="flex items-center bg-gray-100 border border-gray-200 rounded-lg p-0.5">
            <button
              onClick={() => setFontSize('sm')}
              className={`px-2 py-0.5 text-xs rounded font-bold transition-all ${
                fontSize === 'sm' ? 'bg-[#2D2D2D] text-white' : 'text-gray-600 hover:text-black'
              }`}
            >
              A-
            </button>
            <button
              onClick={() => setFontSize('lg')}
              className={`px-2 py-0.5 text-xs rounded font-bold transition-all ${
                fontSize === 'lg' ? 'bg-[#2D2D2D] text-white' : 'text-gray-600 hover:text-black'
              }`}
            >
              A
            </button>
            <button
              onClick={() => setFontSize('xl')}
              className={`px-2 py-0.5 text-xs rounded font-bold transition-all ${
                fontSize === 'xl' ? 'bg-[#2D2D2D] text-white' : 'text-gray-600 hover:text-black'
              }`}
            >
              A+
            </button>
          </div>

          {/* Auto Scroll Toggle */}
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
              autoScroll
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-white text-gray-600 border-gray-200'
            }`}
            title="Auto-scroll to current sentence"
          >
            Auto-scroll {autoScroll ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Main Article Content Display Area */}
      <div className="p-6 md:p-8 flex-1 overflow-y-auto space-y-6 max-w-4xl mx-auto w-full">
        {/* Article Title Header */}
        <div className="border-b border-gray-100 pb-5">
          <h2 className="text-xl md:text-2xl font-semibold text-[#2D2D2D] tracking-tight leading-snug">
            {article.title}
          </h2>
          {article.summary && (
            <div className="mt-4 p-4 bg-purple-50/60 border border-purple-200 rounded-xl">
              <div className="flex items-center gap-1.5 text-purple-900 text-xs font-bold mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>AI Quick Summary (சுருக்கம்):</span>
              </div>
              <p className="text-sm text-purple-950 whitespace-pre-line leading-relaxed">
                {article.summary}
              </p>
            </div>
          )}
        </div>

        {/* Text Body rendered with Paragraphs and Interactive Highlighted Sentences */}
        <div className={`space-y-5 text-[#2D2D2D] ${fontClassMap[fontSize]} font-sans`}>
          {paragraphsWithSentences.map((pSentences, pIdx) => (
            <p key={pIdx} className="leading-relaxed tracking-normal">
              {pSentences.map((s) => {
                const isActive = s.globalIndex === currentSentenceGlobalIndex;
                return (
                  <span
                    key={s.globalIndex}
                    ref={isActive ? activeSentenceRef : null}
                    onClick={() => onSentenceClick(s.globalIndex)}
                    className={`inline cursor-pointer rounded transition-all duration-200 px-1 py-0.5 my-0.5 border ${
                      isActive
                        ? 'bg-blue-100 text-blue-950 border-blue-300 font-semibold shadow-sm'
                        : 'border-transparent hover:bg-gray-100 hover:text-black'
                    }`}
                    title="Click sentence to start reading from here"
                  >
                    {s.text}{' '}
                  </span>
                );
              })}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};
