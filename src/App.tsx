import React, { useState } from 'react';
import { Sparkles, Brain, Code, Layers, MessageSquare, Mail, Github, ExternalLink, Cpu } from 'lucide-react';
import ViTSandbox from './components/ViTSandbox';
import CodeSandbox from './components/CodeSandbox';
import RecruiterQA from './components/RecruiterQA';

export default function App() {
  const [activeTab, setActiveTab] = useState<'sandbox' | 'interpreter' | 'qa'>('sandbox');

  return (
    <div className="min-h-screen bg-[#050508] text-[#e0e0e0] flex flex-col antialiased relative overflow-hidden font-sans">
      
      {/* Immersive Atmospheric Background Elements */}
      <div className="absolute top-[-10%] right-[-5%] w-[450px] h-[450px] bg-cyan-950/25 rounded-full blur-[140px] pointer-events-none select-none z-0"></div>
      <div className="absolute bottom-[-10%] left-[-5%] w-[450px] h-[450px] bg-purple-950/25 rounded-full blur-[140px] pointer-events-none select-none z-0"></div>

      {/* Main Container */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-8 flex-1 flex flex-col gap-6 z-10 relative">
        
        {/* Header Platform Title */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-purple-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.4)]">
              <span className="text-black font-extrabold text-sm italic font-mono">VT</span>
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white uppercase font-sans">
                Vision Transformers <span className="text-cyan-400">Explorer</span>
              </h1>
              <p className="text-[11px] md:text-xs font-mono text-white/50 tracking-wide mt-0.5">
                INTERACTIVE DECODER BLUEPRINT & SELF-ATTENTION VISUALIZER
              </p>
            </div>
          </div>
          
          {/* Active Model Identifier Badge */}
          <div className="flex flex-wrap items-center gap-2.5 font-mono">
            <span className="bg-cyan-950/40 border border-cyan-500/30 text-cyan-400 text-[10px] px-3 py-1 rounded-full uppercase font-bold tracking-wider">
              ViT-Base-16/ImageNet-21k
            </span>
            <span className="bg-white/5 border border-white/10 text-white/60 text-[10px] px-3 py-1 rounded-full uppercase">
              PyTorch 2.0
            </span>
          </div>
        </header>

        {/* Developer Bio / Resume Credentials Card */}
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-4 md:p-6 relative overflow-hidden shadow-xl">
          {/* Subtle grid visual background details */}
          <div className="absolute inset-0 bg-grid justify-center opacity-[0.03] pointer-events-none select-none"></div>

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start md:items-center gap-4">
              {/* Profile Icon with theme gradient */}
              <div className="h-14 w-14 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-500 to-purple-500 flex items-center justify-center text-black font-black text-xl shadow-[0_0_15px_rgba(6,182,212,0.35)] flex-shrink-0 font-sans">
                AD
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-base font-bold font-sans text-white">Anand Dubey</h2>
                  <span className="bg-white/5 text-cyan-400 text-[9px] font-mono px-2 py-0.5 rounded leading-none border border-cyan-500/20 uppercase tracking-widest font-semibold">
                    Deep Learning Engineer
                  </span>
                </div>
                <p className="text-xs text-white/60 leading-relaxed mt-1.5 max-w-xl font-sans">
                  Specializing in computer vision pipelines, multi-head self-attention models, and high-performance PyTorch neural encoder configurations. This immersive showcase displays real-time interactive patch mappings.
                </p>
              </div>
            </div>

            {/* Resume Callout Actions */}
            <div className="flex flex-wrap items-center gap-3">
              {/* GitHub Repo */}
              <a
                href="https://github.com/ananddddubey/Vision-Transformers"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-400/50 text-white/80 hover:text-cyan-400 text-xs font-semibold px-4 py-2.5 rounded-full transition-all shadow-md font-mono uppercase tracking-wider"
              >
                <Github className="w-3.5 h-3.5" />
                <span>GitHub Repository</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-60 ml-0.5" />
              </a>

              {/* Email contact */}
              <a
                href="mailto:career.anand04@gmail.com"
                className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-purple-600 text-white text-xs font-bold px-5 py-2.5 rounded-full hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg shadow-cyan-500/10 font-mono uppercase tracking-wider"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Contact Email</span>
              </a>
            </div>
          </div>
        </div>

        {/* Tab Switcher Selector */}
        <div className="flex border border-white/10 p-1 gap-2 bg-black/40 backdrop-blur-md rounded-xl max-w-lg">
          <button
            onClick={() => setActiveTab('sandbox')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold font-mono rounded-lg transition-all uppercase tracking-wider ${
              activeTab === 'sandbox'
                ? 'bg-gradient-to-r from-cyan-950/55 to-purple-950/55 border border-cyan-500/35 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Sandbox</span>
          </button>

          <button
            onClick={() => setActiveTab('interpreter')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold font-mono rounded-lg transition-all uppercase tracking-wider ${
              activeTab === 'interpreter'
                ? 'bg-gradient-to-r from-cyan-950/55 to-purple-950/55 border border-cyan-500/35 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>Architecture</span>
          </button>

          <button
            onClick={() => setActiveTab('qa')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold font-mono rounded-lg transition-all uppercase tracking-wider ${
              activeTab === 'qa'
                ? 'bg-gradient-to-r from-cyan-950/55 to-purple-950/55 border border-cyan-500/35 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]'
                : 'text-white/50 hover:text-white/80'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>QA Hub</span>
          </button>
        </div>

        {/* Core Rendered Layer */}
        <main className="flex-1 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 p-5 md:p-8 shadow-2xl relative">
          {activeTab === 'sandbox' && (
            <div className="animate-fade-in">
              <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2 uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                    Interactive ViT Sandbox
                  </h2>
                  <p className="text-xs text-white/50 mt-1">
                    Deconstruct images, tune resolutions, and project linear multi-head self-attention attention pathways dynamically.
                  </p>
                </div>
                <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-widest bg-cyan-950/40 px-3 py-1.5 rounded border border-cyan-500/10">
                  Global Focus Mode Active
                </div>
              </div>
              <ViTSandbox />
            </div>
          )}

          {activeTab === 'interpreter' && (
            <div className="animate-fade-in">
              <div className="mb-6">
                <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                  PyTorch Structural walk-through
                </h2>
                <p className="text-xs text-white/50 mt-1">
                  Manipulate hyperparameters dynamically to re-compile layer weights and evaluate sequence complexity math.
                </p>
              </div>
              <CodeSandbox />
            </div>
          )}

          {activeTab === 'qa' && (
            <div className="animate-fade-in">
              <div className="mb-6">
                <h2 className="text-lg font-bold tracking-tight text-white flex items-center gap-2 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                  Recruiter Expert AI Hub
                </h2>
                <p className="text-xs text-white/50 mt-1">
                  Query deep learning theory queries surrounding ViTs, spatial representations, and Anand Dubey's code implementations.
                </p>
              </div>
              <RecruiterQA />
            </div>
          )}
        </main>

        {/* Footer info brand */}
        <footer className="mt-8 border-t border-white/10 pt-5 text-center flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] font-mono text-white/40">
          <div>
            <span>© 2026 Anand Dubey. Vision Transformer Explorer Demonstration.</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-white transition-colors cursor-help">License: Apache-2.0</span>
            <span className="text-white/10">|</span>
            <span className="flex items-center text-[10px] text-green-400 font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
              Local GPU Node Connected
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
