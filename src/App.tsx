import React, { useState, useEffect } from "react";
import { Leaf, Sprout, Loader2, RefreshCcw, History as HistoryIcon, User, X, Clock } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ImageUpload } from "@/src/components/ImageUpload";
import { AnalysisResult } from "@/src/components/AnalysisResult";
import { History } from "@/src/components/History";
import { analyzeCropImage, type CropAnalysis } from "@/src/services/gemini";

interface HistoryItem {
  id: string;
  timestamp: number;
  analysis: CropAnalysis;
  image: string;
}

export default function App() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<CropAnalysis | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Load history from local storage
  useEffect(() => {
    const savedHistory = localStorage.getItem("agri_advisor_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history:", e);
      }
    }
  }, []);

  // Save history to local storage
  useEffect(() => {
    localStorage.setItem("agri_advisor_history", JSON.stringify(history));
  }, [history]);

  const handleImageSelected = async (base64: string, mimeType: string) => {
    if (!base64) {
      setAnalysis(null);
      setCurrentImage(null);
      setError(null);
      return;
    }

    setCurrentImage(base64);
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await analyzeCropImage(base64, mimeType);
      setAnalysis(result);
      
      // Add to history
      const newItem: HistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: Date.now(),
        analysis: result,
        image: base64,
      };
      setHistory((prev) => [newItem, ...prev].slice(0, 20)); // Keep last 20
    } catch (err) {
      console.error("Analysis failed:", err);
      setError("Failed to analyze image. Please try again with a clearer photo of the crop.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectItem = (item: HistoryItem) => {
    setAnalysis(item.analysis);
    setCurrentImage(item.image);
    setIsHistoryOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const reset = () => {
    setAnalysis(null);
    setCurrentImage(null);
    setError(null);
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-slate-900 font-sans">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-emerald-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={reset}>
            <div className="bg-emerald-600 p-1.5 rounded-lg">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-emerald-900">AgriAdvisor</span>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsHistoryOpen(true)}
              className="p-2 text-slate-400 hover:text-emerald-600 transition-colors relative"
            >
              <HistoryIcon className="w-5 h-5" />
              {history.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full" />
              )}
            </button>
            <button 
              onClick={() => setIsProfileOpen(true)}
              className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="flex flex-col items-center text-center mb-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-emerald-100 text-emerald-700 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest mb-6"
          >
            AI-Powered Crop Intelligence
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 tracking-tight leading-[1.1]">
            Your Personal <span className="text-emerald-600">Agri Expert</span>
          </h1>
          <p className="text-slate-500 max-w-2xl text-lg leading-relaxed">
            Upload a photo of your crop or plant to identify diseases, get treatment recommendations, 
            and access expert cultivation guides instantly.
          </p>
        </div>

        <div className="flex flex-col items-center gap-12">
          <div className="w-full max-w-md">
            <ImageUpload onImageSelected={handleImageSelected} />
          </div>

          <AnimatePresence mode="wait">
            {isAnalyzing && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-4 py-12"
              >
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-500/20 blur-xl rounded-full animate-pulse" />
                  <Loader2 className="w-12 h-12 text-emerald-600 animate-spin relative z-10" />
                </div>
                <p className="text-emerald-800 font-medium animate-pulse">Analyzing crop health...</p>
              </motion.div>
            )}

            {error && (
              <motion.div
                key="error"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-red-50 border border-red-100 text-red-700 p-4 rounded-2xl flex items-center gap-3 max-w-md"
              >
                <RefreshCcw className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm font-medium">{error}</p>
              </motion.div>
            )}

            {analysis && !isAnalyzing && (
              <AnalysisResult key="result" analysis={analysis} />
            )}
          </AnimatePresence>
        </div>

        {/* Features Grid */}
        {!analysis && !isAnalyzing && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-24">
            {[
              {
                icon: <Sprout className="w-6 h-6" />,
                title: "Disease Diagnosis",
                desc: "Identify pests and diseases with high accuracy using our advanced computer vision model."
              },
              {
                icon: <Leaf className="w-6 h-6" />,
                title: "Treatment Plans",
                desc: "Get specific recommendations for fertilizers and pesticides tailored to your crop's health."
              },
              {
                icon: <Clock className="w-6 h-6" />,
                title: "Growth Tracking",
                desc: "Access detailed cultivation guides from sowing to harvest for hundreds of crop varieties."
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <AnimatePresence>
        {isHistoryOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHistoryOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[90]"
            />
            <History
              items={history}
              onSelectItem={handleSelectItem}
              onDeleteItem={handleDeleteItem}
              onClose={() => setIsHistoryOpen(false)}
            />
          </>
        )}

        {isProfileOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsProfileOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[2rem] p-8 max-w-md w-full relative z-10 shadow-2xl"
            >
              <button
                onClick={() => setIsProfileOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
                  <User className="w-12 h-12 text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Farmer Profile</h2>
                <p className="text-slate-500 mb-8">Manage your agricultural data and preferences.</p>
                
                <div className="w-full space-y-4 text-left">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Analyses</p>
                    <p className="text-2xl font-bold text-slate-900">{history.length}</p>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Member Since</p>
                    <p className="text-lg font-bold text-slate-900">March 2026</p>
                  </div>
                </div>

                <button
                  onClick={() => setIsProfileOpen(false)}
                  className="w-full mt-8 bg-emerald-600 text-white py-4 rounded-2xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="border-t border-slate-100 py-12 mt-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-emerald-600" />
            <span className="text-lg font-bold text-emerald-900">AgriAdvisor</span>
          </div>
          <p className="text-slate-400 text-sm">
            © 2026 AgriAdvisor AI. Empowering farmers with intelligence.
          </p>
          <div className="flex gap-6 text-slate-400 text-sm font-medium">
            <a href="#" className="hover:text-emerald-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">Terms</a>
            <a href="#" className="hover:text-emerald-600 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
