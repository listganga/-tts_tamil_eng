export type ReadingSource = 'url' | 'file' | 'text';

export interface ArticleItem {
  id: string;
  title: string;
  content: string;
  paragraphs: string[];
  sourceUrl?: string;
  domain?: string;
  fileName?: string;
  lang: 'ta' | 'en' | 'mixed';
  wordCount: number;
  dateAdded: number;
  summary?: string;
}

export interface SpeechVoiceOption {
  name: string;
  lang: string;
  voiceURI: string;
  isTamil: boolean;
  isEnglish: boolean;
  localService: boolean;
}

export interface PlaybackState {
  isPlaying: boolean;
  isPaused: boolean;
  currentParagraphIndex: number;
  currentSentenceIndex: number;
  currentWordIndex: number;
  speechRate: number;
  pitch: number;
  volume: number;
  autoLangDetect: boolean;
  sleepTimerMinutes: number | null;
  sleepTimerRemainingSec: number | null;
  autoScroll: boolean;
  fontSize: 'sm' | 'base' | 'lg' | 'xl' | '2xl';
}

export interface VoiceSettings {
  tamilVoiceURI: string | null;
  englishVoiceURI: string | null;
  preferredLang: 'auto' | 'ta' | 'en';
  rate: number;
  pitch: number;
  volume: number;
}

export interface SentenceItem {
  text: string;
  paragraphIndex: number;
  sentenceIndex: number;
  globalIndex: number;
  lang: 'ta' | 'en';
}
