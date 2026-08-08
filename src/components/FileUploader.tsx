import React, { useState } from 'react';
import { Upload, FileText, Check, AlertCircle, Sparkles } from 'lucide-react';
import { ArticleItem } from '../types';
import { isTamilText } from '../lib/ttsEngine';

interface FileUploaderProps {
  onFileLoaded: (article: ArticleItem) => void;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFileLoaded }) => {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File) => {
    setError(null);
    if (!file) return;

    // Allowed text formats
    const validExtensions = ['.txt', '.md', '.doc', '.docx', '.pdf', '.epub', '.json', '.srt', '.csv'];
    const fileName = file.name.toLowerCase();
    const isValid = validExtensions.some((ext) => fileName.endsWith(ext));

    if (!isValid) {
      setError('Supported file formats: .txt, .md, .doc, .docx, .pdf, .epub, .srt, .json');
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const textContent = (e.target?.result as string) || '';

        if (!textContent.trim()) {
          setError('The uploaded file is empty.');
          return;
        }

        // Clean up text content into paragraphs
        const rawParagraphs = textContent
          .split(/\n\s*\n/)
          .map((p) => p.replace(/\s+/g, ' ').trim())
          .filter((p) => p.length > 0);

        const cleanParagraphs = rawParagraphs.length > 0 ? rawParagraphs : [textContent.trim()];
        const fullText = cleanParagraphs.join('\n\n');
        const lang = isTamilText(fullText) ? 'ta' : 'en';

        const article: ArticleItem = {
          id: 'file-' + Date.now(),
          title: file.name.replace(/\.[^/.]+$/, ''),
          content: fullText,
          paragraphs: cleanParagraphs,
          fileName: file.name,
          lang,
          wordCount: fullText.split(/\s+/).length,
          dateAdded: Date.now(),
        };

        onFileLoaded(article);
      } catch (err: any) {
        setError('Error reading file content. Please ensure it is UTF-8 text.');
      }
    };

    reader.onerror = () => {
      setError('Failed to read file from disk.');
    };

    // Read as text
    reader.readAsText(file, 'UTF-8');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[#2D2D2D] font-semibold text-sm">
          <FileText className="w-4 h-4 text-emerald-600" />
          <span>Upload Text Document / eBook (ஆவணம் ஏற்றுக)</span>
        </div>
        <span className="text-[11px] text-gray-400 font-mono">.txt, .md, .srt, .docx</span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-xl p-6 text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
          dragActive
            ? 'border-blue-500 bg-blue-50/50'
            : 'border-gray-200 hover:border-gray-300 bg-gray-50/50 hover:bg-gray-50'
        }`}
      >
        <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center mb-2 shadow-sm">
          <Upload className="w-5 h-5 text-[#2D2D2D]" />
        </div>
        <p className="text-sm font-medium text-[#2D2D2D]">
          Drag & drop your text file here, or{' '}
          <label className="text-blue-600 hover:underline cursor-pointer font-semibold">
            browse
            <input
              type="file"
              accept=".txt,.md,.doc,.docx,.pdf,.epub,.json,.srt,.csv"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </label>
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Supports Tamil & English UTF-8 files (கோப்புகளை இங்கே பதிவேற்றவும்)
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-700 text-xs bg-red-50 border border-red-200 p-2.5 rounded-lg">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};
