import React, { useState, useEffect } from 'react';
import { Upload, RefreshCw, Cpu, BookOpen, AlertCircle, Sparkles, Sliders } from 'lucide-react';
import InteractiveGrid from './InteractiveGrid';
import { ImagePreset, ViTAnalysisResult } from '../types';

// Standard high-quality Unsplash image presets
const PRESET_IMAGES: ImagePreset[] = [
  {
    id: 'cat',
    name: 'Maine Coon Cat',
    url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=500&q=80',
    category: 'Animal',
    description: 'A detailed close-up shot of a domesticated cat, capturing prominent facial parts like eyes and whiskers.',
    predictedClass: 'Tabby Cat / Domestic Cat',
    confidence: 0.96,
    attentionHighlights: [
      { x: 3, y: 3, weight: 0.95 },
      { x: 4, y: 3, weight: 0.91 },
      { x: 3, y: 4, weight: 0.88 },
      { x: 4, y: 4, weight: 0.94 },
      { x: 5, y: 3, weight: 0.78 },
      { x: 3, y: 5, weight: 0.61 },
      { x: 4, y: 2, weight: 0.52 },
      { x: 5, y: 5, weight: 0.45 }
    ]
  },
  {
    id: 'car',
    name: 'Red Sports Car',
    url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=500&q=80',
    category: 'Vehicle',
    description: 'A performance sports car parked on an empty highway, revealing wheels, headlights, and body curves.',
    predictedClass: 'Sports Car / Racing Car',
    confidence: 0.98,
    attentionHighlights: [
      { x: 2, y: 5, weight: 0.81 },
      { x: 3, y: 5, weight: 0.94 },
      { x: 6, y: 5, weight: 0.92 },
      { x: 7, y: 5, weight: 0.89 },
      { x: 4, y: 4, weight: 0.73 },
      { x: 5, y: 4, weight: 0.76 },
      { x: 3, y: 4, weight: 0.65 },
      { x: 6, y: 4, weight: 0.58 }
    ]
  },
  {
    id: 'plane',
    name: 'Commercial Plane',
    url: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=500&q=80',
    category: 'Aircraft',
    description: 'An airplane cruising mid-air flanked by soft cloud textures, showcasing the fuselage and wings.',
    predictedClass: 'Airliner / Jet Plane',
    confidence: 0.95,
    attentionHighlights: [
      { x: 4, y: 4, weight: 0.97 },
      { x: 5, y: 4, weight: 0.93 },
      { x: 3, y: 4, weight: 0.84 },
      { x: 6, y: 4, weight: 0.81 },
      { x: 4, y: 5, weight: 0.74 },
      { x: 5, y: 3, weight: 0.61 },
      { x: 7, y: 4, weight: 0.55 },
      { x: 2, y: 5, weight: 0.49 }
    ]
  },
  {
    id: 'coffee',
    name: 'Pouring Coffee Cup',
    url: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=500&q=80',
    category: 'Object',
    description: 'Hot black coffee poured into a rustic ceramic mug standing on a wooden surface, with rising steam.',
    predictedClass: 'Coffee Mug / Espresso Cup',
    confidence: 0.92,
    attentionHighlights: [
      { x: 4, y: 3, weight: 0.94 },
      { x: 4, y: 4, weight: 0.98 },
      { x: 5, y: 4, weight: 0.89 },
      { x: 3, y: 4, weight: 0.82 },
      { x: 4, y: 5, weight: 0.71 },
      { x: 5, y: 3, weight: 0.64 },
      { x: 3, y: 3, weight: 0.55 }
    ]
  }
];

export default function ViTSandbox() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>('cat');
  const [imageSize, setImageSize] = useState<number>(224);
  const [patchSize, setPatchSize] = useState<number>(16);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [selectedPatch, setSelectedPatch] = useState<{ x: number; y: number } | null>(null);

  // Active inputs
  const [customImageBase64, setCustomImageBase64] = useState<string | null>(null);
  const [customMimeType, setCustomMimeType] = useState<string | null>(null);
  
  // Results
  const [analysisResult, setAnalysisResult] = useState<ViTAnalysisResult | null>(null);
  const [statusText, setStatusText] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const activePreset = PRESET_IMAGES.find(p => p.id === selectedPresetId);
  const imageSrc = customImageBase64 || activePreset?.url || '';

  // Grid dimensional calculations
  const totalTokens = Math.pow(imageSize / patchSize, 2);
  const flatteningDim = Math.pow(patchSize, 2) * 3; // P*P*3 (RGB)

  // Load preset local simulated result on initial load and preset swap
  useEffect(() => {
    if (!customImageBase64 && activePreset) {
      setSelectedPatch(null);
      // Construct preset mock attention layout reflecting preset coordinates
      setAnalysisResult({
        predictedClass: activePreset.predictedClass,
        confidence: activePreset.confidence,
        topK: [
          { className: activePreset.predictedClass, probability: activePreset.confidence },
          { className: `${activePreset.category} Subtype`, probability: 0.03 },
          { className: 'Noise/Distractor class', probability: 0.01 }
        ],
        attentionAnalysis: {
          globalFocus: `This Vision Transformer attention analysis evaluates standard activations on ${activePreset.name}. Highlighted hotspots display segments attending strongly directly to the [CLS] token.`,
          headBehaviors: [
            { headId: 1, headType: 'Dense Edge Filter', focusDescription: 'Traces fine boundaries, sharp lines, and physical geometry profiles.' },
            { headId: 2, headType: 'Texture Frequency Head', focusDescription: 'Detects repetitive colors, shadows, and low/high frequency elements.' },
            { headId: 3, headType: 'Global Area Integrator', focusDescription: 'Relates peripheral background textures with central subject profiles.' },
            { headId: 4, headType: 'Semantic Specificity Head', focusDescription: 'Pinpoints specific features of maximum class discriminative power.' }
          ]
        },
        simulatedAttentionWeights: ''
      });
    }
  }, [selectedPresetId, customImageBase64]);

  // Handle custom image uploads
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      setErrorText("The selected picture size is too large (maximum limit: 8MB). Please choose a compressed file.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setCustomImageBase64(event.target.result as string);
        setCustomMimeType(file.type);
        setAnalysisResult(null); // Clear previous output to force user to trigger fresh AI run
        setSelectedPatch(null);
        setErrorText(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Run image forward pass via Backend Gemini API
  const handleModelInferenceRun = async () => {
    setIsLoading(true);
    setErrorText(null);
    setStatusText("Initiating Model Pipeline... Partitioning Image Patches");

    try {
      // 1. Convert preset url to base64 if no custom image base64 exists
      let finalBase64 = customImageBase64;
      let finalMime = customMimeType || "image/jpeg";

      if (!finalBase64 && activePreset) {
        setStatusText("Fetching original preset source content...");
        const response = await fetch(activePreset.url);
        const blob = await response.blob();
        finalMime = blob.type;
        
        finalBase64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
      }

      if (!finalBase64) {
        throw new Error("No image data found. Please upload or select a preset.");
      }

      setStatusText("Broadcasting coordinates to Express server...");
      const apiResponse = await fetch('/api/analyze-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          base64Image: finalBase64,
          mimeType: finalMime,
          imageSize,
          patchSize
        }),
      });

      if (!apiResponse.ok) {
        const errPayload = await apiResponse.json();
        throw new Error(errPayload.error || "Server model execution failed.");
      }

      setStatusText("De-serializing model weights and attention maps...");
      const resultObj = await apiResponse.json();
      setAnalysisResult(resultObj);
    } catch (err: any) {
      console.error(err);
      setErrorText(err.message || "Something went wrong during model inference.");
    } finally {
      setIsLoading(false);
      setStatusText(null);
    }
  };

  const currentHighlights = React.useMemo(() => {
    if (analysisResult?.attentionHighlights) {
      return analysisResult.attentionHighlights;
    }
    return activePreset?.attentionHighlights || [];
  }, [analysisResult, activePreset]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-1">
      {/* Left Column: Input Settings & Visualizer Grid */}
      <div className="lg:col-span-7 flex flex-col gap-6">
        
        {/* Sandbox Settings */}
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3">
            <Sliders className="w-5 h-5 text-white/20 hover:rotate-45 transition-transform" />
          </div>

          <h3 className="text-xs font-semibold text-white uppercase tracking-widest mb-4 font-mono flex items-center gap-2">
            <span className="p-1.5 bg-cyan-950/40 border border-cyan-500/20 text-cyan-400 rounded-lg"><Sliders className="w-4 h-4" /></span>
            Hyperparameter Controller
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            {/* Image Preset Select */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest mb-1.5">
                Target Presets
              </label>
              <select
                className="w-full bg-black/30 border border-white/10 text-white text-xs rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-450 font-mono transition-colors"
                value={customImageBase64 ? 'custom' : selectedPresetId}
                onChange={(e) => {
                  if (e.target.value === 'custom') return;
                  setCustomImageBase64(null);
                  setSelectedPresetId(e.target.value);
                  setErrorText(null);
                }}
              >
                {PRESET_IMAGES.map(img => (
                  <option key={img.id} value={img.id} className="bg-[#050508] text-white">
                    {img.name} ({img.category})
                  </option>
                ))}
                {customImageBase64 && <option value="custom" className="bg-[#050508] text-white">★ Uploaded File</option>}
              </select>
            </div>

            {/* Custom File Upload */}
            <div>
              <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest mb-1.5">
                Upload Custom Image
              </label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                  id="sandbox-image-uploader"
                />
                <label
                  htmlFor="sandbox-image-uploader"
                  className="w-full flex items-center justify-center gap-2 bg-black/30 hover:bg-white/5 border border-white/10 hover:border-cyan-500/30 text-white/80 text-xs font-semibold rounded-xl px-3 py-2.5 cursor-pointer font-mono transition-all"
                >
                  <Upload className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Choose file (Max 8MB)</span>
                </label>
              </div>
            </div>
          </div>

          {/* Sizing Toggles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-white/10 pt-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest">
                  Scale (H×W)
                </label>
                <span className="text-[11px] font-mono font-bold text-cyan-405">{imageSize} px</span>
              </div>
              <input
                type="range"
                min="112"
                max="384"
                step="56"
                value={imageSize}
                onChange={(e) => {
                  setImageSize(Number(e.target.value));
                  setSelectedPatch(null);
                }}
                className="w-full accent-cyan-400 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[9px] font-mono text-white/40 mt-1">
                <span>112px</span>
                <span>224px (Base)</span>
                <span>384px</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest">
                  Patch Dimension (p)
                </label>
                <span className="text-[11px] font-mono font-bold text-cyan-405">{patchSize} px</span>
              </div>
              <input
                type="range"
                min="8"
                max="32"
                step="8"
                value={patchSize}
                onChange={(e) => {
                  setPatchSize(Number(e.target.value));
                  setSelectedPatch(null);
                }}
                className="w-full accent-cyan-400 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[9px] font-mono text-white/40 mt-1">
                <span>8px (Fine)</span>
                <span>16p / 16 (Base/16)</span>
                <span>32px (Coarse)</span>
              </div>
            </div>
          </div>
        </div>

        {/* The Grid Component */}
        <InteractiveGrid
          imageSrc={imageSrc}
          imageSize={imageSize}
          patchSize={patchSize}
          attentionHighlights={currentHighlights}
          selectedPatch={selectedPatch}
          onPatchClick={(x, y) => setSelectedPatch({ x, y })}
          showAttentionHeatmap={showHeatmap}
          isLoading={isLoading}
          predictedClass={analysisResult?.predictedClass}
        />
      </div>

      {/* Right Column: Calculations, Attention Summary & Model Prediction Output */}
      <div className="lg:col-span-5 flex flex-col gap-6">

        {/* Patch Embedding Mathematical Profile */}
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 relative">
          <h3 className="text-xs font-semibold font-mono text-white/50 uppercase tracking-widest mb-3.5 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            Tokenisation Math Engine
          </h3>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-white/5 border border-white/5 rounded-xl p-3">
              <span className="block text-[9px] font-mono text-white/40 uppercase tracking-wide">Sequence Tokens (N)</span>
              <span className="text-lg font-mono font-bold text-white tracking-tight mt-0.5 block">
                {totalTokens} <span className="text-xs font-normal text-white/40">+ 1 [CLS]</span>
              </span>
              <span className="block text-[8px] font-mono text-white/30 mt-1">
                (H×W)/p² = ({imageSize}²)/{patchSize}²
              </span>
            </div>

            <div className="bg-white/5 border border-white/5 rounded-xl p-3">
              <span className="block text-[9px] font-mono text-white/40 uppercase tracking-wide">Flattened Dim (D)</span>
              <span className="text-lg font-mono font-bold text-white tracking-tight mt-0.5 block">
                {flatteningDim} <span className="text-xs font-normal text-white/40">dims</span>
              </span>
              <span className="block text-[8px] font-mono text-white/30 mt-1">
                p²×C = {patchSize}²×3
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-cyan-950/20 border border-cyan-500/20 rounded-xl p-3 text-xs text-white/70 leading-relaxed font-normal">
            <BookOpen className="w-4 h-4 text-cyan-400 flex-shrink-0" />
            <span>
              Each of the <b className="text-cyan-350">{totalTokens} patches</b> is flattened and mapped linearly into an embedded space, preserving spatial arrangements via learned coordinate offsets.
            </span>
          </div>
        </div>

        {/* Interactive Forward Pass Trigger */}
        <div className="bg-black/30 backdrop-blur-sm border border-white/10 rounded-2xl p-4 flex flex-col items-center gap-3">
          <div className="flex items-center justify-between w-full">
            <span className="text-xs font-mono text-white/55">Inference Status:</span>
            <span className="bg-white/5 px-2.5 py-1 rounded text-[9px] font-mono text-cyan-400 border border-cyan-500/10 font-bold uppercase tracking-widest">
              Ready for calculation
            </span>
          </div>

          <button
            onClick={handleModelInferenceRun}
            disabled={isLoading}
            className={`w-full flex items-center justify-center gap-2.5 px-5 py-3.5 rounded-xl text-xs font-bold font-mono transition-all uppercase tracking-widest ${
              isLoading
                ? 'bg-white/5 text-white/20 border border-white/10 cursor-not-allowed'
                : 'bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 text-white font-bold hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] hover:scale-[1.01] active:scale-[0.98] transition-all duration-200 cursor-pointer'
            }`}
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-cyan-405" />
                <span>Forward pass loading...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>COMPUTE TRANSFORMER PIPELINE</span>
              </>
            )}
          </button>

          {statusText && (
            <p className="text-[10px] font-mono text-white/55 italic animate-pulse">
              {statusText}
            </p>
          )}

          {errorText && (
            <div className="w-full flex items-start gap-2 bg-red-950/20 border border-red-500/20 rounded-xl p-3 text-[11px] text-red-350 leading-relaxed">
              <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400 mt-0.5" />
              <span>{errorText}</span>
            </div>
          )}
        </div>

        {/* Transformer Encoder Inference Report */}
        {analysisResult && (
          <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col gap-4 animate-fade-in relative">
            <div>
              <div className="flex justify-between items-center mb-1.5 border-b border-white/10 pb-2">
                <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/60">
                   Attention Softmax Activation
                </h4>
                <span className="text-[10px] font-mono text-cyan-400">Log Odds Probability</span>
              </div>

              {/* Top probabilities list */}
              <div className="flex flex-col gap-2.5 mt-3">
                {analysisResult.topK.map((item, idx) => (
                  <div key={idx} className="flex flex-col gap-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-mono text-white/80 truncate max-w-[200px]" title={item.className}>
                        {idx + 1}. {item.className}
                      </span>
                      <span className="font-mono text-cyan-400 font-extrabold text-sm">
                        {(item.probability * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-white/5 border border-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full transition-all duration-500"
                        style={{ width: `${item.probability * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Self-Attention head report */}
            <div className="border-t border-white/10 pt-4 mt-1">
              <h4 className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/60 mb-2">
                 Multi-Head Attention Vectors
              </h4>
              <p className="text-xs text-white/60 mb-3 leading-relaxed font-normal font-sans">
                {analysisResult.attentionAnalysis.globalFocus}
              </p>

              <div className="grid grid-cols-1 gap-2">
                {analysisResult.attentionAnalysis.headBehaviors?.map((head, index) => (
                  <div key={index} className="bg-white/5 border border-white/5 rounded-xl p-3">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider">
                        Head #{head.headId || index + 1}: {head.headType}
                      </span>
                    </div>
                    <span className="text-[11px] text-white/55 leading-snug block font-sans">
                      {head.focusDescription}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Heatmap Visibility Toggle */}
            <div className="flex items-center justify-between border-t border-white/10 pt-3">
              <span className="text-[10px] font-mono font-semibold tracking-wider text-white/50 uppercase">Renderer Overlay Filter</span>
              <button
                onClick={() => setShowHeatmap(!showHeatmap)}
                className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  showHeatmap ? 'bg-cyan-500' : 'bg-white/10'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-black shadow ring-0 transition duration-200 ease-in-out ${
                    showHeatmap ? 'translate-x-5 bg-white' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
