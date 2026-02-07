
import React, { useState, useCallback, useRef } from 'react';
import { TRENDING_TEMPLATES, APP_MODES } from './constants';
import { Suggestion, AnalysisResult } from './types';
import { analyzeImageForCaptions, deepAnalyzeImage, editImageWithAI } from './services/geminiService';
import { MemeCanvas } from './components/MemeCanvas';

const App: React.FC = () => {
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [topText, setTopText] = useState('');
  const [bottomText, setBottomText] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [exportedMeme, setExportedMeme] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setCurrentImage(event.target?.result as string);
        setTopText('');
        setBottomText('');
        setSuggestions([]);
        setAnalysis(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTemplateSelect = (url: string) => {
    setCurrentImage(url);
    setTopText('');
    setBottomText('');
    setSuggestions([]);
    setAnalysis(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const generateMagicCaptions = async () => {
    if (!currentImage) return;
    setLoading(true);
    setError(null);
    try {
      const res = await analyzeImageForCaptions(currentImage);
      setSuggestions(res);
    } catch (err) {
      console.error(err);
      setError("Failed to generate captions. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeepAnalysis = async () => {
    if (!currentImage) return;
    setLoading(true);
    setError(null);
    try {
      const res = await deepAnalyzeImage(currentImage);
      setAnalysis(res);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze image.");
    } finally {
      setLoading(false);
    }
  };

  const handleAIEdit = async () => {
    if (!currentImage || !editPrompt) return;
    setLoading(true);
    setError(null);
    try {
      const edited = await editImageWithAI(currentImage, editPrompt);
      if (edited) {
        setCurrentImage(edited);
        setEditPrompt('');
      } else {
        setError("AI couldn't edit this image as requested.");
      }
    } catch (err) {
      console.error(err);
      setError("Image editing failed.");
    } finally {
      setLoading(false);
    }
  };

  const applySuggestion = (s: Suggestion) => {
    setTopText(s.top || '');
    setBottomText(s.bottom || '');
  };

  const downloadMeme = () => {
    if (!exportedMeme) return;
    const link = document.createElement('a');
    link.download = `mememagic-${Date.now()}.png`;
    link.href = exportedMeme;
    link.click();
  };

  return (
    <div className="min-h-screen bg-slate-900 pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-4 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <i className="fa-solid fa-face-laugh-squint text-white text-2xl"></i>
            </div>
            <h1 className="text-2xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              MemeMagic AI
            </h1>
          </div>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-full font-semibold transition-all"
          >
            <i className="fa-solid fa-cloud-arrow-up"></i>
            <span>Upload Photo</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleImageUpload} 
          />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Editor Area */}
        <div className="lg:col-span-7 space-y-6">
          {currentImage ? (
            <>
              <MemeCanvas 
                imageSrc={currentImage} 
                topText={topText} 
                bottomText={bottomText} 
                onExport={setExportedMeme}
              />
              
              <div className="bg-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={generateMagicCaptions}
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-500/20"
                  >
                    {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
                    Magic Caption
                  </button>
                  <button 
                    onClick={handleDeepAnalysis}
                    disabled={loading}
                    className="bg-slate-700 hover:bg-slate-600 text-white p-3 rounded-xl font-bold transition-all"
                    title="Deep Analyze"
                  >
                    <i className="fa-solid fa-magnifying-glass-chart"></i>
                  </button>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm flex items-center gap-2">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    {error}
                  </div>
                )}

                {suggestions.length > 0 && (
                  <div className="space-y-3 pt-4 border-t border-slate-700">
                    <h3 className="text-slate-400 font-semibold text-sm uppercase tracking-wider">AI Suggestions</h3>
                    <div className="grid grid-cols-1 gap-2">
                      {suggestions.map((s, i) => (
                        <button 
                          key={i}
                          onClick={() => applySuggestion(s)}
                          className="text-left bg-slate-900 hover:bg-indigo-900/30 border border-slate-700 hover:border-indigo-500/50 p-3 rounded-xl transition-all group"
                        >
                          <p className="text-white font-medium line-clamp-1">{s.top}</p>
                          {s.bottom && <p className="text-indigo-300 text-sm italic line-clamp-1">{s.bottom}</p>}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {analysis && (
                  <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-700 space-y-2 text-sm">
                    <h4 className="font-bold text-indigo-400 flex items-center gap-2">
                      <i className="fa-solid fa-brain"></i>
                      Image Insights
                    </h4>
                    <p className="text-slate-300"><span className="text-slate-500 font-medium">Description:</span> {analysis.description}</p>
                    <p className="text-slate-300"><span className="text-slate-500 font-medium">Mood:</span> {analysis.mood}</p>
                    <p className="text-slate-300"><span className="text-slate-500 font-medium">Humor:</span> {analysis.humorAngle}</p>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="aspect-video bg-slate-800 rounded-3xl border-4 border-dashed border-slate-700 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-indigo-500/50 transition-all group"
            >
              <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                <i className="fa-solid fa-image text-3xl text-slate-400 group-hover:text-white"></i>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-slate-300">Start with your own photo</p>
                <p className="text-slate-500">or pick a template below</p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-800 p-6 rounded-2xl shadow-xl space-y-6">
            <h2 className="text-xl font-bold flex items-center gap-2 text-white">
              <i className="fa-solid fa-pen-to-square"></i>
              Customize
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-slate-400 text-xs font-bold uppercase mb-2">Top Text</label>
                <textarea 
                  value={topText}
                  onChange={(e) => setTopText(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 transition-all resize-none"
                  rows={2}
                  placeholder="Enter top text..."
                />
              </div>
              <div>
                <label className="block text-slate-400 text-xs font-bold uppercase mb-2">Bottom Text</label>
                <textarea 
                  value={bottomText}
                  onChange={(e) => setBottomText(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-white focus:outline-none focus:border-indigo-500 transition-all resize-none"
                  rows={2}
                  placeholder="Enter bottom text..."
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-700">
              <label className="block text-slate-400 text-xs font-bold uppercase mb-2">AI Image Editor</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  placeholder="e.g. Add a retro filter..."
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 transition-all"
                />
                <button 
                  onClick={handleAIEdit}
                  disabled={loading || !editPrompt}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white px-3 rounded-xl transition-all"
                >
                  <i className="fa-solid fa-sparkles"></i>
                </button>
              </div>
              <p className="text-[10px] text-slate-500 mt-2 italic">Using Gemini 2.5 Flash Image for precise edits.</p>
            </div>

            <button 
              onClick={downloadMeme}
              disabled={!exportedMeme}
              className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white py-4 rounded-xl font-extrabold text-lg transition-all flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-download"></i>
              Export & Download
            </button>
          </div>

          <div className="bg-slate-800 p-6 rounded-2xl shadow-xl">
             <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-white">
              <i className="fa-solid fa-fire"></i>
              Trending Templates
            </h2>
            <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {TRENDING_TEMPLATES.map((tpl) => (
                <button 
                  key={tpl.id}
                  onClick={() => handleTemplateSelect(tpl.url)}
                  className="group relative aspect-square overflow-hidden rounded-xl bg-slate-900 hover:ring-2 hover:ring-indigo-500 transition-all"
                >
                  <img src={tpl.url} alt={tpl.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                    <span className="text-[10px] font-bold text-white truncate">{tpl.name}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Floating Action Button for Mobile Upload */}
      <button 
        onClick={() => fileInputRef.current?.click()}
        className="fixed bottom-6 right-6 lg:hidden w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-2xl shadow-indigo-600/40 active:scale-95 transition-transform"
      >
        <i className="fa-solid fa-plus text-2xl"></i>
      </button>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #1e293b;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #475569;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #6366f1;
        }
      `}</style>
    </div>
  );
};

export default App;
