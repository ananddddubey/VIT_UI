import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, RefreshCw, Cpu, MessageSquare, Brain } from 'lucide-react';
import { Message } from '../types';

const SUGGESTED_QUESTIONS = [
  {
    label: "ViT vs ConvNets Inductive Bias",
    query: "Explain the difference in Inductive Bias between Vision Transformers and standard CNNs. Why do ViTs scale better with larger datasets?"
  },
  {
    label: "Self-Attention Mathematics",
    query: "Can you detail the mathematical workflow of the Multi-Head Self-Attention (MHSA) mechanism in ViTs, and explain the O(N^2) complexity?"
  },
  {
    label: "Anand's PyTorch Structure",
    query: "How does Anand Dubey implement and structure his Vision Transformers repository on PyTorch? What optimization pipelines are used?"
  },
  {
    label: "Training & Warmup Protocols",
    query: "Why are training augmentations (like MixUp, CutMix) and learning rate warm-ups critical when training a ViT from scratch, and how do they prevent overfitting?"
  }
];

export default function RecruiterQA() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Hello! I am Anand Dubey's Deep Learning portfolio assistant. I have detailed, mathematically-grounded expertise on Vision Transformers, Convolutional Networks, and custom training cycles.\n\nAsk me anything about Anand's work, the spatial projection equations, or select one of the core technical discussion points below!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom when conversation advances
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);
    setErrorText(null);

    try {
      const response = await fetch('/api/recruiter-qa', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: messages.filter(m => m.id !== 'welcome'),
          userQuestion: textToSend
        })
      });

      if (!response.ok) {
        const errPayload = await response.json();
        throw new Error(errPayload.error || "Failed to reach QA assistant.");
      }

      const payload = await response.json();
      
      const aiMsg: Message = {
        id: Math.random().toString(),
        sender: 'ai',
        text: payload.text || "I processed your request but returned an empty response.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "An error occurred compiling the response.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col bg-[#050608] border border-slate-800 rounded-xl overflow-hidden h-[620px] shadow-2xl relative">
      {/* QA Header */}
      <div className="bg-[#0b0c10] border-b border-slate-800 px-4 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="w-4.5 h-4.5 text-emerald-400" />
          <div>
            <span className="text-xs font-mono font-bold text-slate-200 block">ViT Portfolio Core AI Engine</span>
            <span className="text-[10px] text-slate-450 font-mono">Powered by Gemini-3.5-Flash</span>
          </div>
        </div>
        <div className="bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 text-[9px] font-mono px-2 py-0.5 rounded uppercase font-bold tracking-wide">
          Recruiter Demo Agent
        </div>
      </div>

      {/* Messages Thread container */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-auto p-4 md:p-6 flex flex-col gap-4 select-text"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col max-w-[85%] ${
              msg.sender === 'user' ? 'self-end items-end' : 'self-start items-start'
            }`}
          >
            {/* Sender Meta */}
            <span className="text-[9px] font-mono text-slate-500 mb-1 flex items-center gap-1">
              {msg.sender === 'user' ? (
                <>
                  <span>Recruiter Guest</span>
                  <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                  <span>{msg.timestamp}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                  <span className="text-emerald-400 font-bold">Anand's AI Specialist</span>
                  <span className="w-1 h-1 bg-emerald-800 rounded-full"></span>
                  <span>{msg.timestamp}</span>
                </>
              )}
            </span>

            {/* Bubble */}
            <div
              className={`rounded-xl p-3 text-xs leading-relaxed ${
                msg.sender === 'user'
                  ? 'bg-slate-800 border border-slate-700 text-slate-100 rounded-tr-none'
                  : 'bg-slate-900/60 border border-slate-805/85 text-slate-300 rounded-tl-none whitespace-pre-wrap'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="self-start flex flex-col items-start max-w-[85%]">
            <span className="text-[9px] font-mono text-slate-500 mb-1 flex items-center gap-1">
              <RefreshCw className="w-2.5 h-2.5 animate-spin text-emerald-500" />
              <span className="text-emerald-500">Formulating deep learning equations...</span>
            </span>
            <div className="rounded-xl p-3 bg-slate-900/40 border border-slate-850 text-xs text-slate-400 italic">
              Analyzing transformer parameters and model structures...
            </div>
          </div>
        )}

        {errorText && (
          <div className="w-full bg-red-950/25 border border-red-500/20 rounded-lg p-3 text-xs text-red-300 flex flex-col gap-1">
            <span className="font-bold">Error connecting to Portfolio AI:</span>
            <span>{errorText}</span>
          </div>
        )}
      </div>

      {/* Suggested Fast Actions Questions */}
      <div className="border-t border-slate-850 p-3 bg-slate-950/30 flex flex-col gap-1.5">
        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-semibold">
          Select Conversation Staruters
        </span>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_QUESTIONS.map((item, index) => (
            <button
              key={index}
              onClick={() => handleSendMessage(item.query)}
              disabled={isLoading}
              className="bg-slate-900 border border-slate-800 hover:border-emerald-500/40 hover:bg-slate-850 text-slate-400 hover:text-emerald-300 text-[10.5px] font-medium font-sans px-2.5 py-1.5 rounded-lg text-left transition-all truncate max-w-[280px] xs:max-w-full"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form container */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputValue);
        }}
        className="p-3 bg-[#0b0c10] border-t border-slate-800 flex items-center gap-2"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask about self-attention, inductive biases, patch projections..."
          disabled={isLoading}
          className="flex-1 bg-slate-900 border border-slate-750 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:border-emerald-500 font-sans transition-colors placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          className={`p-2.5 rounded-lg transition-all ${
            isLoading || !inputValue.trim()
              ? 'bg-slate-850 border border-slate-800 text-slate-600 cursor-not-allowed'
              : 'bg-emerald-500 hover:bg-emerald-400 text-black'
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
