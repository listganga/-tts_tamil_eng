import React, { useState } from 'react';
import { Globe, ArrowRight, Loader2, Sparkles, CheckCircle2, AlertCircle, Link2 } from 'lucide-react';
import { ArticleItem } from '../types';

interface ArticleFetcherProps {
  onArticleLoaded: (article: ArticleItem) => void;
}

export const ArticleFetcher: React.FC<ArticleFetcherProps> = ({ onArticleLoaded }) => {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sampleLinks = [
    {
      label: 'BBC Tamil News',
      url: 'https://www.bbc.com/tamil',
      desc: 'தமிழ் செய்திகள்',
    },
    {
      label: 'Hindu Tamil',
      url: 'https://www.hindutamil.in',
      desc: 'இன்றைய நாளிதழ்',
    },
    {
      label: 'Wikipedia Article',
      url: 'https://ta.wikipedia.org/wiki/தமிழ்',
      desc: 'தமிழ் விக்கிப்பீடியா',
    },
  ];

  const handleFetch = async (targetUrl?: string) => {
    const fetchUrl = targetUrl || url;
    if (!fetchUrl.trim()) {
      setError('தயவுசெய்து ஒரு இணையதள முகவரியை (URL) உள்ளிடவும்.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/fetch-article', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: fetchUrl }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch article text.');
      }

      const newArticle: ArticleItem = {
        id: 'article-' + Date.now(),
        title: data.title || 'Web Article',
        content: data.text,
        paragraphs: data.paragraphs || [data.text],
        sourceUrl: data.url,
        domain: data.domain,
        lang: data.detectedLang || 'ta',
        wordCount: data.wordCount || data.text.split(/\s+/).length,
        dateAdded: Date.now(),
      };

      onArticleLoaded(newArticle);
      setUrl('');
    } catch (err: any) {
      setError(err.message || 'Error loading web article. You can paste text directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">
      <div className="flex items-center gap-2 text-[#2D2D2D] font-semibold text-sm">
        <Globe className="w-4 h-4 text-blue-600" />
        <span>Read Web Article (இணையதள கட்டுரை வாசிப்பு)</span>
      </div>

      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Link2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleFetch()}
              placeholder="Paste news or article link (e.g. bbc.com/tamil, wikipedia.org)..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-[#2D2D2D] placeholder-gray-400 text-sm focus:outline-none focus:border-blue-500 focus:bg-white transition-all"
            />
          </div>
          <button
            onClick={() => handleFetch()}
            disabled={loading}
            className="px-5 py-2.5 bg-[#2D2D2D] hover:bg-black disabled:opacity-50 text-white font-medium text-sm rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Reading...</span>
              </>
            ) : (
              <>
                <span>Extract Article</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Quick Test Links */}
        <div className="pt-2 border-t border-gray-100">
          <p className="text-xs text-gray-400 mb-2 font-medium">Quick Test Article Links:</p>
          <div className="flex flex-wrap gap-2">
            {sampleLinks.map((link, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setUrl(link.url);
                  handleFetch(link.url);
                }}
                disabled={loading}
                className="text-xs bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-3 h-3 text-blue-600" />
                <span className="font-medium text-[#2D2D2D]">{link.label}</span>
                <span className="text-[10px] text-gray-400">({link.desc})</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
