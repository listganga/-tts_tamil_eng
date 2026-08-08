import React from 'react';
import { X, History, Trash2, Globe, FileText, Type, ArrowRight, Bookmark } from 'lucide-react';
import { ArticleItem } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: ArticleItem[];
  onSelectArticle: (article: ArticleItem) => void;
  onClearHistory: () => void;
  onRemoveItem: (id: string) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectArticle,
  onClearHistory,
  onRemoveItem,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
      <div className="bg-white border-l border-gray-200 w-full max-w-md h-full p-6 shadow-xl flex flex-col space-y-5 text-[#2D2D2D]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-[#2D2D2D]">Saved Articles & History</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-black hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {history.length === 0 ? (
            <div className="text-center py-12 text-gray-400 space-y-2">
              <Bookmark className="w-8 h-8 mx-auto text-gray-300" />
              <p className="text-sm font-medium text-gray-600">No saved articles yet.</p>
              <p className="text-xs text-gray-400">Articles and web links you read will appear here.</p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="bg-gray-50 border border-gray-200 hover:border-blue-400 rounded-xl p-3.5 space-y-2 transition-all group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    onClick={() => {
                      onSelectArticle(item);
                      onClose();
                    }}
                    className="cursor-pointer space-y-1 flex-1 min-w-0"
                  >
                    <div className="flex items-center gap-1.5 text-xs text-blue-600 font-mono">
                      {item.sourceUrl ? (
                        <Globe className="w-3 h-3 shrink-0" />
                      ) : item.fileName ? (
                        <FileText className="w-3 h-3 shrink-0" />
                      ) : (
                        <Type className="w-3 h-3 shrink-0" />
                      )}
                      <span className="truncate">{item.domain || item.fileName || 'Direct Text'}</span>
                      <span className="text-gray-300">•</span>
                      <span className="text-emerald-700 uppercase text-[10px] font-bold">{item.lang}</span>
                    </div>

                    <h4 className="font-semibold text-[#2D2D2D] text-sm group-hover:text-blue-600 transition-colors line-clamp-2">
                      {item.title}
                    </h4>
                  </div>

                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="p-1 rounded text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1 border-t border-gray-200/60">
                  <span>{item.wordCount} words</span>
                  <button
                    onClick={() => {
                      onSelectArticle(item);
                      onClose();
                    }}
                    className="text-blue-600 group-hover:underline flex items-center gap-1 cursor-pointer font-medium"
                  >
                    <span>Read Now</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Clear */}
        {history.length > 0 && (
          <div className="border-t border-gray-100 pt-3">
            <button
              onClick={onClearHistory}
              className="w-full py-2 bg-gray-50 hover:bg-red-50 text-gray-600 hover:text-red-600 border border-gray-200 hover:border-red-200 rounded-xl text-xs font-medium transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History ({history.length})</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
