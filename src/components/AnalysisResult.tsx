import React, { useState } from "react";
import { CheckCircle2, AlertCircle, Info, Calendar, Clock, Leaf, TrendingUp, TrendingDown, Minus, DollarSign, ThumbsUp, ThumbsDown, Globe } from "lucide-react";
import { motion } from "motion/react";
import { type CropAnalysis } from "@/src/services/gemini";

interface AnalysisResultProps {
  analysis: CropAnalysis;
}

export function AnalysisResult({ analysis }: AnalysisResultProps) {
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const isHealthy = analysis.healthStatus.toLowerCase().includes("healthy");

  const TrendIcon = {
    up: TrendingUp,
    down: TrendingDown,
    stable: Minus,
  }[analysis.marketData.marketTrend];

  const trendColor = {
    up: "text-emerald-500",
    down: "text-rose-500",
    stable: "text-slate-400",
  }[analysis.marketData.marketTrend];

  const currentPrice = currency === "INR" ? analysis.marketData.currentPriceINR : analysis.marketData.currentPriceUSD;
  const futurePrice = currency === "INR" ? analysis.marketData.futurePricePredictionINR : analysis.marketData.futurePricePredictionUSD;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl space-y-6 pb-12"
    >
      {/* Header Card */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100 overflow-hidden relative">
        <div className={`absolute top-0 right-0 p-4 ${isHealthy ? "text-emerald-500" : "text-amber-500"}`}>
          {isHealthy ? <CheckCircle2 className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
        </div>
        <div className="flex items-center gap-3 mb-2">
          <Leaf className="w-5 h-5 text-emerald-600" />
          <span className="text-sm font-semibold text-emerald-600 uppercase tracking-wider">Analysis Result</span>
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-1">{analysis.cropName}</h2>
        <p className={`text-lg font-medium ${isHealthy ? "text-emerald-600" : "text-amber-600"}`}>
          Status: {analysis.healthStatus}
        </p>
        <div className="mt-4 flex items-center gap-2 text-slate-500 text-sm">
          <Info className="w-4 h-4" />
          <span>Confidence: {(analysis.confidenceScore * 100).toFixed(1)}%</span>
        </div>
      </div>

      {/* Market Insights */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-emerald-600" />
            <h3 className="text-lg font-bold text-slate-900">Market Insights</h3>
          </div>
          
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setCurrency("INR")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                currency === "INR" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              ₹ INR
            </button>
            <button
              onClick={() => setCurrency("USD")}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                currency === "USD" ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              $ USD
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Current Price</p>
            <p className="text-lg font-bold text-slate-900">{currentPrice}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Future Prediction</p>
            <p className="text-lg font-bold text-slate-900">{futurePrice}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Trend</p>
            <div className="flex items-center gap-2">
              <TrendIcon className={`w-5 h-5 ${trendColor}`} />
              <p className={`text-lg font-bold capitalize ${trendColor}`}>{analysis.marketData.marketTrend}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Advantages & Disadvantages */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-emerald-50/50 rounded-3xl p-6 border border-emerald-100">
          <div className="flex items-center gap-2 mb-4">
            <ThumbsUp className="w-5 h-5 text-emerald-600" />
            <h3 className="text-lg font-bold text-emerald-900">Advantages</h3>
          </div>
          <ul className="space-y-2">
            {analysis.advantages.map((adv, i) => (
              <li key={i} className="flex gap-2 text-sm text-emerald-800">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                {adv}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-rose-50/50 rounded-3xl p-6 border border-rose-100">
          <div className="flex items-center gap-2 mb-4">
            <ThumbsDown className="w-5 h-5 text-rose-600" />
            <h3 className="text-lg font-bold text-rose-900">Disadvantages</h3>
          </div>
          <ul className="space-y-2">
            {analysis.disadvantages.map((dis, i) => (
              <li key={i} className="flex gap-2 text-sm text-rose-800">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 flex-shrink-0" />
                {dis}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Description */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-900 mb-3">Description</h3>
        <p className="text-slate-600 leading-relaxed">{analysis.description}</p>
      </div>

      {/* Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-emerald-50 rounded-3xl p-6 border border-emerald-100">
          <h3 className="text-lg font-bold text-emerald-900 mb-4">Fertilizers & Pesticides</h3>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold text-emerald-700 uppercase mb-2">Fertilizers</p>
              <ul className="list-disc list-inside text-emerald-800 space-y-1 text-sm">
                {analysis.recommendations.fertilizers.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-700 uppercase mb-2">Pesticides</p>
              <ul className="list-disc list-inside text-emerald-800 space-y-1 text-sm">
                {analysis.recommendations.pesticides.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-amber-50 rounded-3xl p-6 border border-amber-100">
          <h3 className="text-lg font-bold text-amber-900 mb-4">Immediate Actions</h3>
          <ul className="space-y-3">
            {analysis.recommendations.immediateActions.map((action, i) => (
              <li key={i} className="flex gap-3 text-sm text-amber-800">
                <div className="w-5 h-5 rounded-full bg-amber-200 flex-shrink-0 flex items-center justify-center text-amber-700 font-bold text-[10px]">
                  {i + 1}
                </div>
                {action}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Cultivation Guide */}
      <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-emerald-500 rounded-xl">
            <Leaf className="w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">Cultivation Guide</h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white/10 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-emerald-400 mb-1">
              <Calendar className="w-4 h-4" />
              <span className="text-xs font-bold uppercase">Best Season</span>
            </div>
            <p className="text-lg font-medium">{analysis.cultivationGuide.bestSeason}</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-4">
            <div className="flex items-center gap-2 text-emerald-400 mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-bold uppercase">Duration</span>
            </div>
            <p className="text-lg font-medium">{analysis.cultivationGuide.growthDuration}</p>
          </div>
        </div>

        <div className="space-y-4">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Growth Steps</p>
          <div className="space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-white/10">
            {analysis.cultivationGuide.steps.map((step, i) => (
              <div key={i} className="flex gap-4 relative">
                <div className="w-6 h-6 rounded-full bg-emerald-500 flex-shrink-0 flex items-center justify-center text-xs font-bold z-10">
                  {i + 1}
                </div>
                <p className="text-slate-300 text-sm leading-relaxed pt-0.5">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
