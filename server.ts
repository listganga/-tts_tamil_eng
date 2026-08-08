import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import * as cheerio from 'cheerio';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Helper function to detect Tamil text
function detectLanguage(text: string): 'ta' | 'en' {
  const tamilRegex = /[\u0B80-\u0BFF]/;
  const tamilMatchCount = (text.match(/[\u0B80-\u0BFF]/g) || []).length;
  // If more than 5% of characters or 20+ Tamil characters, consider Tamil
  if (tamilMatchCount > 20 || (text.length > 0 && tamilMatchCount / text.length > 0.05)) {
    return 'ta';
  }
  return 'en';
}

// API: Fetch Web Article Content
app.post('/api/fetch-article', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'Valid URL is required' });
    }

    let targetUrl = url.trim();
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      targetUrl = 'https://' + targetUrl;
    }

    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept-Language': 'ta,en;q=0.9,en-US;q=0.8',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch article: HTTP status ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // Remove non-content elements
    $('script, style, iframe, nav, footer, header, noscript, svg, form, .ad, .ads, .social-share, .comments').remove();

    // Title extraction
    let title =
      $('h1').first().text().trim() ||
      $('meta[property="og:title"]').attr('content') ||
      $('title').text().trim() ||
      'Web Article';

    // Body paragraph extraction
    const paragraphTexts: string[] = [];
    
    // Look for article containers or paragraphs
    const articleContainer = $('article, main, .article-content, .post-content, .entry-content, #content');
    const scope = articleContainer.length > 0 ? articleContainer : $('body');

    scope.find('p, h2, h3, li').each((_, el) => {
      const pText = $(el).text().trim().replace(/\s+/g, ' ');
      if (pText.length > 25) { // filter out tiny navigation snippets
        paragraphTexts.push(pText);
      }
    });

    const fullText = paragraphTexts.join('\n\n');
    const parsedDomain = new URL(targetUrl).hostname.replace('www.', '');
    const detectedLang = detectLanguage(fullText || title);

    if (paragraphTexts.length === 0) {
      // Fallback if no <p> tags matched well
      const fallbackText = $('body').text().trim().replace(/\s+/g, ' ');
      if (fallbackText.length > 50) {
        return res.json({
          title,
          url: targetUrl,
          domain: parsedDomain,
          text: fallbackText.slice(0, 10000),
          paragraphs: [fallbackText.slice(0, 5000)],
          detectedLang: detectLanguage(fallbackText),
        });
      }
      return res.status(422).json({ error: 'Could not extract readable article text from this web page. Try pasting the text directly.' });
    }

    res.json({
      title,
      url: targetUrl,
      domain: parsedDomain,
      text: fullText,
      paragraphs: paragraphTexts,
      detectedLang,
      wordCount: fullText.split(/\s+/).length,
    });
  } catch (error: any) {
    console.error('Error fetching article:', error);
    res.status(500).json({
      error: error.message || 'Failed to extract article content. Please verify the URL.',
    });
  }
});

// API: AI Article Summary using Gemini
app.post('/api/gemini-summarize', async (req, res) => {
  try {
    const { text, lang } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text is required for summarization' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Gemini API Key is missing.' });
    }

    const ai = new GoogleGenAI({ apiKey });
    const isTamil = lang === 'ta' || detectLanguage(text) === 'ta';

    const prompt = isTamil
      ? `தயவுசெய்து பின்வரும் உரையின் முக்கிய கருத்துக்களை 3 முதல் 5 சுருக்கமான தமிழில் உள்ள குறிப்புகளாக சுருக்கித் தரவும். நேரடியாக வாசிக்கக்கூடியவாறு எளிய வாக்கியங்களில் எழுதவும்:\n\n${text.slice(0, 8000)}`
      : `Please summarize the key points of the following article in 3-5 concise, easy-to-read bullet points suitable for text-to-speech reading:\n\n${text.slice(0, 8000)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    res.json({ summary: response.text });
  } catch (err: any) {
    console.error('Gemini summarize error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate AI summary' });
  }
});

// API: AI Translation (Tamil <-> English)
app.post('/api/gemini-translate', async (req, res) => {
  try {
    const { text, targetLang } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'Gemini API Key is missing.' });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = targetLang === 'ta'
      ? `Translate the following text into fluent Tamil suitable for Text-to-Speech reading out loud. Output ONLY the translated Tamil text:\n\n${text.slice(0, 5000)}`
      : `Translate the following Tamil text into clear English suitable for Text-to-Speech reading out loud. Output ONLY the translated English text:\n\n${text.slice(0, 5000)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    res.json({ translatedText: response.text });
  } catch (err: any) {
    console.error('Gemini translate error:', err);
    res.status(500).json({ error: err.message || 'Failed to translate text' });
  }
});

// Serve frontend with Vite in dev, static files in prod
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
