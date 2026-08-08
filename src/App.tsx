import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Globe,
  FileText,
  Type,
  Play,
  Volume2,
  Languages,
  Smartphone,
  BookOpen,
  Sparkles,
  HelpCircle,
  AlertCircle,
  X,
} from 'lucide-react';
import { ArticleItem, PlaybackState, SentenceItem, SpeechVoiceOption, VoiceSettings } from './types';
import { extractSentences, findBestVoice, getSystemVoices, SAMPLE_ARTICLES } from './lib/ttsEngine';
import { AndroidHeader } from './components/AndroidHeader';
import { ArticleFetcher } from './components/ArticleFetcher';
import { FileUploader } from './components/FileUploader';
import { DirectTextInput } from './components/DirectTextInput';
import { TtsReaderView } from './components/TtsReaderView';
import { TtsControls } from './components/TtsControls';
import { VoiceSettingsModal } from './components/VoiceSettingsModal';
import { AiAssistantModal } from './components/AiAssistantModal';
import { HistoryDrawer } from './components/HistoryDrawer';

export default function App() {
  // Voice & System Settings State
  const [voices, setVoices] = useState<SpeechVoiceOption[]>([]);
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(() => {
    try {
      const saved = localStorage.getItem('android_tts_voice_settings');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      tamilVoiceURI: null,
      englishVoiceURI: null,
      preferredLang: 'auto',
      rate: 1.0,
      pitch: 1.0,
      volume: 1.0,
    };
  });

  // Current Active Article & Sentences
  const [article, setArticle] = useState<ArticleItem | null>(() => SAMPLE_ARTICLES[0]);
  const [sentences, setSentences] = useState<SentenceItem[]>(() =>
    extractSentences(SAMPLE_ARTICLES[0].paragraphs)
  );

  // Playback & UI Control States
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState<number>(0);
  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    isPlaying: false,
    isPaused: false,
    currentParagraphIndex: 0,
    currentSentenceIndex: 0,
    currentWordIndex: 0,
    speechRate: 1.0,
    pitch: 1.0,
    volume: 1.0,
    autoLangDetect: true,
    sleepTimerMinutes: null,
    sleepTimerRemainingSec: null,
    autoScroll: true,
    fontSize: 'base',
  });

  // History & Saved Articles
  const [history, setHistory] = useState<ArticleItem[]>(() => {
    try {
      const saved = localStorage.getItem('android_tts_history');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return SAMPLE_ARTICLES;
  });

  // Navigation & Modal Views
  const [activeInputTab, setActiveInputTab] = useState<'url' | 'file' | 'text'>('text');
  const [isVoiceSettingsOpen, setIsVoiceSettingsOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);

  // References
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const isPlayingRef = useRef(false);
  isPlayingRef.current = playbackState.isPlaying;

  // Load available system voices on mount
  const loadVoices = useCallback(async () => {
    const sysVoices = await getSystemVoices();
    setVoices(sysVoices);
  }, []);

  useEffect(() => {
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => loadVoices();
    }
  }, [loadVoices]);

  // Persist Voice Settings
  useEffect(() => {
    localStorage.setItem('android_tts_voice_settings', JSON.stringify(voiceSettings));
  }, [voiceSettings]);

  // Persist History
  useEffect(() => {
    localStorage.setItem('android_tts_history', JSON.stringify(history));
  }, [history]);

  // When article changes, extract new sentences and reset speech index
  const handleLoadArticle = (newArticle: ArticleItem) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setArticle(newArticle);
    const extracted = extractSentences(newArticle.paragraphs);
    setSentences(extracted);
    setCurrentSentenceIndex(0);
    setPlaybackState((prev) => ({ ...prev, isPlaying: false, isPaused: false }));

    // Add to history if not present
    setHistory((prev) => {
      const exists = prev.some((item) => item.id === newArticle.id || item.content === newArticle.content);
      if (exists) return prev;
      return [newArticle, ...prev.slice(0, 25)];
    });
  };

  // Core Speech Synthesis Playback Function
  const playSentenceAtIndex = useCallback(
    (index: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (index < 0 || index >= sentences.length) {
        setPlaybackState((prev) => ({ ...prev, isPlaying: false, isPaused: false }));
        return;
      }

      window.speechSynthesis.cancel();

      const targetSentence = sentences[index];
      const targetLang = targetSentence.lang;

      const utterance = new SpeechSynthesisUtterance(targetSentence.text);
      utterance.rate = playbackState.speechRate;
      utterance.pitch = voiceSettings.pitch;
      utterance.volume = voiceSettings.volume;

      // Select proper voice (Tamil vs English)
      const selectedVoice = findBestVoice(
        voices,
        targetLang,
        targetLang === 'ta' ? voiceSettings.tamilVoiceURI : voiceSettings.englishVoiceURI
      );

      if (selectedVoice) {
        const sysVoiceList = window.speechSynthesis.getVoices();
        const matchSys = sysVoiceList.find((v) => v.voiceURI === selectedVoice.voiceURI);
        if (matchSys) {
          utterance.voice = matchSys;
        } else {
          utterance.lang = targetLang === 'ta' ? 'ta-IN' : 'en-US';
        }
      } else {
        utterance.lang = targetLang === 'ta' ? 'ta-IN' : 'en-US';
      }

      utterance.onstart = () => {
        setPlaybackState((prev) => ({ ...prev, isPlaying: true, isPaused: false }));
      };

      utterance.onend = () => {
        // Automatically play next sentence
        if (isPlayingRef.current && index < sentences.length - 1) {
          setCurrentSentenceIndex(index + 1);
          playSentenceAtIndex(index + 1);
        } else {
          setPlaybackState((prev) => ({ ...prev, isPlaying: false, isPaused: false }));
        }
      };

      utterance.onerror = (e) => {
        console.warn('Utterance speech error:', e);
        if (isPlayingRef.current && index < sentences.length - 1) {
          setCurrentSentenceIndex(index + 1);
          playSentenceAtIndex(index + 1);
        } else {
          setPlaybackState((prev) => ({ ...prev, isPlaying: false }));
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    },
    [sentences, voices, voiceSettings, playbackState.speechRate]
  );

  // Toggle Play / Pause
  const handlePlayPause = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (playbackState.isPlaying) {
      window.speechSynthesis.cancel();
      setPlaybackState((prev) => ({ ...prev, isPlaying: false, isPaused: true }));
    } else {
      playSentenceAtIndex(currentSentenceIndex);
    }
  };

  // Stop Speech
  const handleStop = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    setCurrentSentenceIndex(0);
    setPlaybackState((prev) => ({ ...prev, isPlaying: false, isPaused: false }));
  };

  // Jump to sentence on click
  const handleSentenceClick = (globalIndex: number) => {
    setCurrentSentenceIndex(globalIndex);
    playSentenceAtIndex(globalIndex);
  };

  // Prev / Next Sentence
  const handlePrevSentence = () => {
    const newIdx = Math.max(0, currentSentenceIndex - 1);
    setCurrentSentenceIndex(newIdx);
    if (playbackState.isPlaying) {
      playSentenceAtIndex(newIdx);
    }
  };

  const handleNextSentence = () => {
    const newIdx = Math.min(sentences.length - 1, currentSentenceIndex + 1);
    setCurrentSentenceIndex(newIdx);
    if (playbackState.isPlaying) {
      playSentenceAtIndex(newIdx);
    }
  };

  // Speed Change
  const handleChangeSpeed = (speed: number) => {
    setPlaybackState((prev) => ({ ...prev, speechRate: speed }));
    setVoiceSettings((prev) => ({ ...prev, rate: speed }));
    if (playbackState.isPlaying) {
      playSentenceAtIndex(currentSentenceIndex);
    }
  };

  // Sleep Timer Handler
  const handleSetSleepTimer = (minutes: number | null) => {
    setPlaybackState((prev) => ({ ...prev, sleepTimerMinutes: minutes }));
  };

  useEffect(() => {
    if (!playbackState.sleepTimerMinutes) return;
    const timerMs = playbackState.sleepTimerMinutes * 60 * 1000;
    const timeout = setTimeout(() => {
      handleStop();
      setPlaybackState((prev) => ({ ...prev, sleepTimerMinutes: null }));
    }, timerMs);

    return () => clearTimeout(timeout);
  }, [playbackState.sleepTimerMinutes]);

  // Active Voice for current sentence
  const currentSentenceLang = sentences[currentSentenceIndex]?.lang || article?.lang || 'ta';
  const activeVoiceOption = findBestVoice(
    voices,
    currentSentenceLang === 'ta' ? 'ta' : 'en',
    currentSentenceLang === 'ta' ? voiceSettings.tamilVoiceURI : voiceSettings.englishVoiceURI
  );

  const isCurrentBookmarked = history.some((h) => h.id === article?.id);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#2D2D2D] flex flex-col font-sans pb-28">
      {/* Android Top Header */}
      <AndroidHeader
        voices={voices}
        tamilVoice={findBestVoice(voices, 'ta', voiceSettings.tamilVoiceURI)}
        englishVoice={findBestVoice(voices, 'en', voiceSettings.englishVoiceURI)}
        onOpenVoiceSettings={() => setIsVoiceSettingsOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenAi={() => setIsAiModalOpen(true)}
        isMobileView={isMobileView}
        setIsMobileView={setIsMobileView}
        hasArticle={!!article}
      />

      {/* Main App Canvas Container */}
      <main
        className={`flex-1 mx-auto w-full transition-all duration-300 p-4 md:p-6 ${
          isMobileView
            ? 'max-w-md border-x border-gray-200 shadow-xl bg-white rounded-3xl my-4 p-4'
            : 'max-w-7xl'
        }`}
      >
        <div className="space-y-6">
          {/* Top Source Switcher Tabs */}
          <div className="bg-white border border-gray-200 rounded-2xl p-2 shadow-sm">
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => setActiveInputTab('text')}
                className={`py-2.5 px-3 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeInputTab === 'text'
                    ? 'bg-[#2D2D2D] text-white shadow-sm'
                    : 'text-gray-600 hover:text-black hover:bg-gray-100'
                }`}
              >
                <Type className="w-4 h-4" />
                <span>Text / Scratchpad</span>
              </button>

              <button
                onClick={() => setActiveInputTab('url')}
                className={`py-2.5 px-3 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeInputTab === 'url'
                    ? 'bg-[#2D2D2D] text-white shadow-sm'
                    : 'text-gray-600 hover:text-black hover:bg-gray-100'
                }`}
              >
                <Globe className="w-4 h-4" />
                <span>Web Article URL</span>
              </button>

              <button
                onClick={() => setActiveInputTab('file')}
                className={`py-2.5 px-3 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  activeInputTab === 'file'
                    ? 'bg-[#2D2D2D] text-white shadow-sm'
                    : 'text-gray-600 hover:text-black hover:bg-gray-100'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Upload Document</span>
              </button>
            </div>
          </div>

          {/* Active Input Panel */}
          {activeInputTab === 'text' && <DirectTextInput onTextLoaded={handleLoadArticle} />}
          {activeInputTab === 'url' && <ArticleFetcher onArticleLoaded={handleLoadArticle} />}
          {activeInputTab === 'file' && <FileUploader onFileLoaded={handleLoadArticle} />}

          {/* Main TTS Reader Window */}
          {article ? (
            <TtsReaderView
              article={article}
              sentences={sentences}
              currentSentenceGlobalIndex={currentSentenceIndex}
              isPlaying={playbackState.isPlaying}
              onSentenceClick={handleSentenceClick}
              fontSize={playbackState.fontSize}
              setFontSize={(size) => setPlaybackState((prev) => ({ ...prev, fontSize: size }))}
              autoScroll={playbackState.autoScroll}
              setAutoScroll={(val) => setPlaybackState((prev) => ({ ...prev, autoScroll: val }))}
              onOpenAi={() => setIsAiModalOpen(true)}
              onSaveBookmark={() => {
                setHistory((prev) => [article, ...prev.filter((item) => item.id !== article.id)]);
              }}
              isBookmarked={isCurrentBookmarked}
            />
          ) : (
            <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center text-gray-500 space-y-3 shadow-sm">
              <BookOpen className="w-10 h-10 mx-auto text-gray-400" />
              <p className="text-base font-medium text-[#2D2D2D]">No article loaded yet.</p>
              <p className="text-xs text-gray-500">Paste text, extract a web article URL, or upload a document to begin.</p>
            </div>
          )}
        </div>
      </main>

      {/* Floating Bottom Media Player Controls */}
      {article && (
        <TtsControls
          playbackState={playbackState}
          activeSentenceIndex={currentSentenceIndex}
          totalSentences={sentences.length}
          currentLanguage={currentSentenceLang === 'ta' ? 'ta' : 'en'}
          activeVoice={activeVoiceOption}
          onPlayPause={handlePlayPause}
          onStop={handleStop}
          onPrevSentence={handlePrevSentence}
          onNextSentence={handleNextSentence}
          onChangeSpeed={handleChangeSpeed}
          onSetSleepTimer={handleSetSleepTimer}
          onOpenVoiceSettings={() => setIsVoiceSettingsOpen(true)}
        />
      )}

      {/* Modals & Drawers */}
      <VoiceSettingsModal
        isOpen={isVoiceSettingsOpen}
        onClose={() => setIsVoiceSettingsOpen(false)}
        voices={voices}
        voiceSettings={voiceSettings}
        onUpdateSettings={(newS) => setVoiceSettings((prev) => ({ ...prev, ...newS }))}
        onRefreshVoices={loadVoices}
      />

      {article && (
        <AiAssistantModal
          isOpen={isAiModalOpen}
          onClose={() => setIsAiModalOpen(false)}
          article={article}
          onApplyNewArticleText={(title, text) => {
            const rawParagraphs = text.split(/\n\s*\n/).filter((p) => p.trim());
            const newArt: ArticleItem = {
              id: 'ai-' + Date.now(),
              title,
              content: text,
              paragraphs: rawParagraphs.length > 0 ? rawParagraphs : [text],
              lang: article.lang,
              wordCount: text.split(/\s+/).length,
              dateAdded: Date.now(),
            };
            handleLoadArticle(newArt);
          }}
        />
      )}

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectArticle={handleLoadArticle}
        onClearHistory={() => setHistory([])}
        onRemoveItem={(id) => setHistory((prev) => prev.filter((item) => item.id !== id))}
      />

      {/* Help Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-gray-200 rounded-2xl max-w-lg w-full p-6 space-y-4 relative text-[#2D2D2D] shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2 font-semibold text-[#2D2D2D] text-base">
                <HelpCircle className="w-5 h-5 text-blue-600" />
                <span>Android TTS Engine Guide</span>
              </div>
              <button
                onClick={() => setIsHelpOpen(false)}
                className="p-1 text-gray-400 hover:text-black cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-gray-600 leading-relaxed">
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-1 text-blue-950">
                <h4 className="font-semibold text-blue-900">🇮🇳 Tamil Language Speech Synthesis</h4>
                <p>
                  This application uses your operating system's built-in Google Speech Synthesis Engine to read Tamil and English text out loud naturally.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-[#2D2D2D]">How to use:</h4>
                <ul className="list-disc list-inside space-y-1 text-gray-600">
                  <li><strong>Text / Scratchpad:</strong> Paste or type any text directly in Tamil or English.</li>
                  <li><strong>Web Articles:</strong> Paste news URL (e.g. BBC Tamil) to automatically extract readable paragraphs.</li>
                  <li><strong>Documents:</strong> Upload .txt, .md, .docx, .pdf text files.</li>
                  <li><strong>Click-to-Read:</strong> Tap any sentence in the reader view to start listening from that point.</li>
                  <li><strong>Speed & Timer:</strong> Adjust playback speed from 0.5x up to 2.5x and set a sleep timer.</li>
                </ul>
              </div>
            </div>

            <button
              onClick={() => setIsHelpOpen(false)}
              className="w-full py-2 bg-[#2D2D2D] hover:bg-black text-white rounded-xl text-xs font-semibold cursor-pointer shadow-sm"
            >
              Got it!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
