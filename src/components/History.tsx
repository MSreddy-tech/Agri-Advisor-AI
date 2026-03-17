import React from "react";
import { History as HistoryIcon, Trash2, ChevronRight, Leaf } from "lucide-react";
import { motion } from "motion/react";
import { type CropAnalysis } from "@/src/services/gemini";

interface HistoryItem {
  id: string;
  timestamp: number;
  analysis: CropAnalysis;
  image: string;
}

interface HistoryProps {
  items: HistoryItem[];
  onSelectItem: (item: HistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onClose: () => void;
}

export function History({ items, onSelectItem, onDeleteItem, onClose }: HistoryProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 300 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 300 }}
      className="fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl z-[100] flex flex-col"
    >
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-emerald-600 text-white">
        <div className="flex items-center gap-2">
          <HistoryIcon className="w-5 h-5" />
          <h2 className="text-xl font-bold">Analysis History</h2>
        </div>
        <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-4">
            <HistoryIcon className="w-12 h-12 opacity-20" />
            <p className="text-sm font-medium">No history yet</p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="group bg-white border border-slate-100 rounded-2xl p-3 flex gap-4 hover:border-emerald-200 hover:shadow-sm transition-all cursor-pointer relative"
              onClick={() => onSelectItem(item)}
            >
              <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border border-slate-100">
                <img src={item.image} alt={item.analysis.cropName} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0 py-1">
                <div className="flex items-center gap-1.5 mb-1">
                  <Leaf className="w-3 h-3 text-emerald-600" />
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
                    {item.analysis.healthStatus}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 truncate">{item.analysis.cropName}</h3>
                <p className="text-xs text-slate-400 mt-1">
                  {new Date(item.timestamp).toLocaleDateString()} at {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteItem(item.id);
                }}
                className="absolute top-2 right-2 p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
