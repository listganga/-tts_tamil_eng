import { SentenceItem, SpeechVoiceOption } from '../types';

// Helper to check if text contains Tamil characters
export function isTamilText(text: string): boolean {
  const tamilRegex = /[\u0B80-\u0BFF]/;
  const tamilMatchCount = (text.match(/[\u0B80-\u0BFF]/g) || []).length;
  // If text has Tamil characters
  return tamilMatchCount > 0 && (tamilMatchCount > 10 || tamilMatchCount / text.length > 0.03);
}

// Sentence splitter for Tamil & English
export function extractSentences(paragraphs: string[]): SentenceItem[] {
  const items: SentenceItem[] = [];
  let globalIndex = 0;

  paragraphs.forEach((pText, pIdx) => {
    if (!pText || !pText.trim()) return;

    // Split paragraph into sentences using regex matching terminal punctuation or line breaks
    // Preserve Tamil punctuation (.), (!), (?), (|), newlines
    const rawSentences = pText
      .split(/(?<=[.!?|\n])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    rawSentences.forEach((sText, sIdx) => {
      // Clean up multiple spaces
      const cleaned = sText.replace(/\s+/g, ' ');
      const lang = isTamilText(cleaned) ? 'ta' : 'en';

      items.push({
        text: cleaned,
        paragraphIndex: pIdx,
        sentenceIndex: sIdx,
        globalIndex: globalIndex++,
        lang,
      });
    });
  });

  return items;
}

// Available TTS Voices Manager
export function getSystemVoices(): Promise<SpeechVoiceOption[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve([]);
      return;
    }

    let voices = window.speechSynthesis.getVoices();

    if (voices.length > 0) {
      resolve(formatVoices(voices));
      return;
    }

    // Chrome/Android loads voices asynchronously
    const handleVoicesChanged = () => {
      voices = window.speechSynthesis.getVoices();
      window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      resolve(formatVoices(voices));
    };

    window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);

    // Timeout fallback if event never fires
    setTimeout(() => {
      window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      resolve(formatVoices(window.speechSynthesis.getVoices()));
    }, 1200);
  });
}

function formatVoices(voices: SpeechSynthesisVoice[]): SpeechVoiceOption[] {
  return voices.map((v) => {
    const langLower = v.lang.toLowerCase();
    const nameLower = v.name.toLowerCase();

    const isTamil =
      langLower.includes('ta') ||
      langLower.includes('tam') ||
      nameLower.includes('tamil') ||
      nameLower.includes('தமிழ்');

    const isEnglish =
      langLower.includes('en') ||
      nameLower.includes('english') ||
      nameLower.includes('en-');

    return {
      name: v.name,
      lang: v.lang,
      voiceURI: v.voiceURI,
      isTamil,
      isEnglish,
      localService: v.localService,
    };
  });
}

// Select best matching voice for language
export function findBestVoice(
  voices: SpeechVoiceOption[],
  lang: 'ta' | 'en',
  preferredVoiceURI?: string | null
): SpeechVoiceOption | null {
  if (preferredVoiceURI) {
    const match = voices.find((v) => v.voiceURI === preferredVoiceURI);
    if (match) return match;
  }

  if (lang === 'ta') {
    // Look for explicit Tamil voice
    const tamilVoice =
      voices.find((v) => v.isTamil && (v.lang.includes('ta-IN') || v.lang.includes('ta_IN'))) ||
      voices.find((v) => v.isTamil) ||
      voices.find((v) => v.name.toLowerCase().includes('google') && v.isTamil);
    if (tamilVoice) return tamilVoice;
  }

  if (lang === 'en') {
    // Look for Indian English or US English voice
    const englishVoice =
      voices.find((v) => v.isEnglish && (v.lang.includes('en-IN') || v.lang.includes('en_IN'))) ||
      voices.find((v) => v.isEnglish && (v.lang.includes('en-US') || v.lang.includes('en_US'))) ||
      voices.find((v) => v.isEnglish);
    if (englishVoice) return englishVoice;
  }

  // Fallback to any voice
  return voices[0] || null;
}

// Sample Tamil and English articles for instant demonstration
export const SAMPLE_ARTICLES = [
  {
    id: 'sample-ta-1',
    title: 'செயற்கை நுண்ணறிவு மற்றும் தமிழ் மொழி வளர்ச்சி',
    lang: 'ta' as const,
    domain: 'இணையக் கட்டுரை',
    wordCount: 145,
    dateAdded: Date.now(),
    paragraphs: [
      'செயற்கை நுண்ணறிவு (AI) தொழில்நுட்பம் உலகெங்கிலும் உள்ள பல மொழிகளில் புரட்சியை ஏற்படுத்தி வருகிறது. தமிழ் மொழியும் இதற்கு விதிவிலக்கல்ல.',
      'இன்றைய நவீன ஸ்மார்ட்போன்களில் உள்ள உரையிலிருந்து பேச்சுக்கு மாற்றும் செயலி (Text-To-Speech) மூலம் தமிழ் உரைகளை மிகத் தெளிவாகவும் இயல்பாகவும் கேட்க முடியும்.',
      'ஆசிரியர்கள், மாணவர்கள், பார்வை குறைபாடு உள்ளவர்கள் மற்றும் செய்திகளை பயணத்தின் போது கேட்க விரும்புவோருக்கு இந்த ஆண்ட்ராய்டு உரை வாசிப்பு வசதி பெரிதும் பயனுள்ளதாக இருக்கிறது.',
      'தமிழும் ஆங்கிலமும் கலந்த உரைகளையும் இந்த அமைப்பால் தானாகவே கண்டறிந்து துல்லியமாக வாசிக்க முடியும் என்பது இதன் சிறப்பு அம்சமாகும்.'
    ],
    content: `செயற்கை நுண்ணறிவு (AI) தொழில்நுட்பம் உலகெங்கிலும் உள்ள பல மொழிகளில் புரட்சியை ஏற்படுத்தி வருகிறது. தமிழ் மொழியும் இதற்கு விதிவிலக்கல்ல.

இன்றைய நவீன ஸ்மார்ட்போன்களில் உள்ள உரையிலிருந்து பேச்சுக்கு மாற்றும் செயலி (Text-To-Speech) மூலம் தமிழ் உரைகளை மிகத் தெளிவாகவும் இயல்பாகவும் கேட்க முடியும்.

ஆசிரியர்கள், மாணவர்கள், பார்வை குறைபாடு உள்ளவர்கள் மற்றும் செய்திகளை பயணத்தின் போது கேட்க விரும்புவோருக்கு இந்த ஆண்ட்ராய்டு உரை வாசிப்பு வசதி பெரிதும் பயனுள்ளதாக இருக்கிறது.

தமிழும் ஆங்கிலமும் கலந்த உரைகளையும் இந்த அமைப்பால் தானாகவே கண்டறிந்து துல்லியமாக வாசிக்க முடியும் என்பது இதன் சிறப்பு அம்சமாகும்.`
  },
  {
    id: 'sample-en-1',
    title: 'How Android Built-In Text-to-Speech Enhances Reading',
    lang: 'en' as const,
    domain: 'Tech Review',
    wordCount: 160,
    dateAdded: Date.now() - 10000,
    paragraphs: [
      'Android\'s built-in Text-to-Speech (TTS) engine is one of the most powerful accessibility features available on mobile devices today.',
      'Whether you are listening to long web articles during your daily commute or having text documents read out loud while multitasking, TTS transforms screen reading into an engaging audio experience.',
      'With neural voice synthesis and offline language models, modern TTS engines now support multiple languages including English, Tamil, Spanish, Hindi, and more with natural intonation and cadence.',
      'This application utilizes your device\'s native speech engine to deliver hands-free reading with real-time text synchronization, variable playback speed, and automatic language detection.'
    ],
    content: `Android's built-in Text-to-Speech (TTS) engine is one of the most powerful accessibility features available on mobile devices today.

Whether you are listening to long web articles during your daily commute or having text documents read out loud while multitasking, TTS transforms screen reading into an engaging audio experience.

With neural voice synthesis and offline language models, modern TTS engines now support multiple languages including English, Tamil, Spanish, Hindi, and more with natural intonation and cadence.

This application utilizes your device's native speech engine to deliver hands-free reading with real-time text synchronization, variable playback speed, and automatic language detection.`
  },
  {
    id: 'sample-mixed-1',
    title: 'Bilingual Tamil & English Article - இருமொழி கட்டுரை',
    lang: 'mixed' as const,
    domain: 'Bilingual News',
    wordCount: 130,
    dateAdded: Date.now() - 20000,
    paragraphs: [
      'Welcome to the bilingual Text-To-Speech reader application. உங்களை அன்புடன் வரவேற்கிறோம்.',
      'This reader automatically switches speech synthesis engine based on paragraph language. இந்த செயலி தமிழ் மற்றும் ஆங்கில உரைகளை தானாகக் கண்டறிந்து பேசும்.',
      'Enjoy reading news articles, text documents, and e-books anytime! செய்திகள் மற்றும் புத்தகங்களை இப்போது எளிதாகக் கேட்டு மகிழுங்கள்!'
    ],
    content: `Welcome to the bilingual Text-To-Speech reader application. உங்களை அன்புடன் வரவேற்கிறோம்.

This reader automatically switches speech synthesis engine based on paragraph language. இந்த செயலி தமிழ் மற்றும் ஆங்கில உரைகளை தானாகக் கண்டறிந்து பேசும்.

Enjoy reading news articles, text documents, and e-books anytime! செய்திகள் மற்றும் புத்தகங்களை இப்போது எளிதாகக் கேட்டு மகிழுங்கள்!`
  }
];
