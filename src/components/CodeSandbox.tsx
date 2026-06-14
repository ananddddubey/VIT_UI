import React, { useState } from 'react';
import { Code, Terminal, Brain, HardDrive, Cpu, HelpCircle } from 'lucide-react';

export default function CodeSandbox() {
  // Configurable parameters
  const [embedDim, setEmbedDim] = useState<number>(768);
  const [numHeads, setNumHeads] = useState<number>(12);
  const [layers, setLayers] = useState<number>(12);
  const [mlpRatio, setMlpRatio] = useState<number>(4);
  const [patchSize, setPatchSize] = useState<number>(16);
  const [imageSize, setImageSize] = useState<number>(224);

  // Computed weights numbers
  const numPatches = Math.pow(imageSize / patchSize, 2);
  
  // Weights elements math
  const patchEmbedWeights = patchSize * patchSize * 3 * embedDim;
  const posEmbedWeights = (numPatches + 1) * embedDim;
  
  // Single block weights
  const attnWeightsPerBlock = 4 * embedDim * embedDim; // Q, K, V + Output projections
  const mlpWeightsPerBlock = 2 * embedDim * (embedDim * mlpRatio);
  const lnWeightsPerBlock = 4 * embedDim; // 2 layernorms per block (each weight & bias)
  
  const blockWeights = attnWeightsPerBlock + mlpWeightsPerBlock + lnWeightsPerBlock;
  const totalEncoderWeights = blockWeights * layers;
  
  // Classification head
  const clsHeadWeights = embedDim * 1000; // ImageNet 1000 classes

  const totalParams = patchEmbedWeights + posEmbedWeights + totalEncoderWeights + clsHeadWeights;

  const patchesPerRow = Math.floor(imageSize / patchSize);
  const headDim = Math.floor(embedDim / numHeads);

  const displayFormatNumber = (num: number) => {
    if (num >= 1e6) {
      return (num / 1e6).toFixed(2) + ' M';
    }
    return num.toLocaleString();
  };

  // Standard PyTorch code block with interpolated parameters
  const getPytorchCode = () => {
    return `import torch
import torch.nn as nn

class PatchEmbedding(nn.Module):
    """
    Splits visual image into patches and projects into a linear embedding space.
    Input Shape: (B, C, H, W) -> (B, N, D)
    """
    def __init__(self, img_size=${imageSize}, patch_size=${patchSize}, in_chans=3, embed_dim=${embedDim}):
        super().__init__()
        self.img_size = img_size
        self.patch_size = patch_size
        self.n_patches = (img_size // patch_size) ** 2
        
        # Convolutional projection acts as equivalent to flattening + linear projection
        self.proj = nn.Conv2d(
            in_chans, 
            embed_dim, 
            kernel_size=patch_size, 
            stride=patch_size
        )

    def forward(self, x):
        # x: [B, 3, ${imageSize}, ${imageSize}]
        x = self.proj(x)  # [B, ${embedDim}, ${patchesPerRow}, ${patchesPerRow}]
        x = x.flatten(2)  # [B, ${embedDim}, ${numPatches}]
        x = x.transpose(1, 2)  # [B, ${numPatches}, ${embedDim}]
        return x

class MultiHeadSelfAttention(nn.Module):
    """
    Multi-Head Self-Attention (MHSA) layer block.
    """
    def __init__(self, dim=${embedDim}, num_heads=${numHeads}, qkv_bias=True, attn_drop=0., proj_drop=0.):
        super().__init__()
        self.num_heads = num_heads
        head_dim = dim // num_heads
        self.scale = head_dim ** -0.5

        # Single projection matrix for Query, Key, and Value
        self.qkv = nn.Linear(dim, dim * 3, bias=qkv_bias)
        self.attn_drop = nn.Dropout(attn_drop)
        self.proj = nn.Linear(dim, dim)
        self.proj_drop = nn.Dropout(proj_drop)

    def forward(self, x):
        B, N, C = x.shape
        # qkv: [B, N, 3 * ${embedDim}] -> q, k, v chunks
        qkv = self.qkv(x).reshape(B, N, 3, self.num_heads, C // self.num_heads).permute(2, 0, 3, 1, 4)
        q, k, v = qkv[0], qkv[1], qkv[2] # [B, ${numHeads}, ${numPatches + 1}, ${headDim}]

        # Scaled dot-product self-attention weights
        attn = (q @ k.transpose(-2, -1)) * self.scale
        attn = attn.softmax(dim=-1)
        attn = self.attn_drop(attn)

        # Output weight projection
        x = (attn @ v).transpose(1, 2).reshape(B, N, C)
        x = self.proj(x)
        x = self.proj_drop(x)
        return x

class TransformerEncoderBlock(nn.Module):
    """
    Standard Vision Transformer Encoder Block consisting of pre-LN, Attention, and MLP.
    """
    def __init__(self, dim=${embedDim}, num_heads=${numHeads}, mlp_ratio=${mlpRatio}):
        super().__init__()
        self.norm1 = nn.LayerNorm(dim)
        self.attn = MultiHeadSelfAttention(dim, num_heads=num_heads)
        self.norm2 = nn.LayerNorm(dim)
        self.mlp = nn.Sequential(
            nn.Linear(dim, int(dim * mlp_ratio)),
            nn.GELU(),
            nn.Linear(int(dim * mlp_ratio), dim)
        )

    def forward(self, x):
        # Pre-LN Layer Normalisation with Residual skip connections
        x = x + self.attn(self.norm1(x))
        x = x + self.mlp(self.norm2(x))
        return x

class VisionTransformer(nn.Module):
    """
    Full Vision Transformer (ViT) implementation.
    """
    def __init__(self, img_size=${imageSize}, patch_size=${patchSize}, embed_dim=${embedDim}, depth=${layers}, num_heads=${numHeads}, num_classes=1000):
        super().__init__()
        self.patch_embed = PatchEmbedding(img_size, patch_size, embed_dim=embed_dim)
        
        # Learnable Class token & Position Embeddings
        self.cls_token = nn.Parameter(torch.zeros(1, 1, embed_dim))
        self.pos_embed = nn.Parameter(torch.zeros(1, self.patch_embed.n_patches + 1, embed_dim))
        
        # Stack of Transformer blocks
        self.blocks = nn.ModuleList([
            TransformerEncoderBlock(dim=embed_dim, num_heads=num_heads)
            for _ in range(depth)
        ])
        
        self.norm = nn.LayerNorm(embed_dim)
        self.head = nn.Linear(embed_dim, num_classes)

    def forward(self, x):
        B = x.shape[0]
        x = self.patch_embed(x) # [B, ${numPatches}, ${embedDim}]
        
        # Concatenate Class token at front
        cls_tokens = self.cls_token.expand(B, -1, -1)
        x = torch.cat((cls_tokens, x), dim=1) # [B, ${numPatches + 1}, ${embedDim}]
        
        # Add Position Embeddings
        x = x + self.pos_embed
        
        for block in self.blocks:
            x = block(x)

        x = self.norm(x)
        
        # Pull Class token out of index 0 for classification task
        return self.head(x[:, 0])
`;
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 p-1">
      {/* Settings & Statistics Sidebar */}
      <div className="xl:col-span-4 flex flex-col gap-6">
        
        {/* Model Configurations Controls */}
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 relative">
          <h3 className="text-xs font-semibold text-white uppercase tracking-widest mb-4 font-mono flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            Parameter Configurer
          </h3>

          <div className="flex flex-col gap-5">
            <div>
              <div className="flex justify-between text-xs font-mono text-white/50 mb-1">
                <span>Embedding Dimension (D)</span>
                <span className="text-cyan-400 font-bold">{embedDim}</span>
              </div>
              <input
                type="range"
                min="192"
                max="1024"
                step="64"
                value={embedDim}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setEmbedDim(val);
                  // Ensure head dimension divide is clean
                  if (val % numHeads !== 0) {
                    const validHeads = [4, 8, 12, 16, 24, 32].filter(h => val % h === 0);
                    if (validHeads.length > 0) {
                      setNumHeads(validHeads[Math.floor(validHeads.length / 2)]);
                    }
                  }
                }}
                className="w-full accent-cyan-400 h-1 bg-white/10 rounded appearance-none cursor-pointer"
              />
              <span className="text-[9px] font-mono text-white/40">Dimensions mapping patch features.</span>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-white/50 mb-1.55">
                <span>Attention Heads (h)</span>
                <span className="text-cyan-400 font-bold">{numHeads}</span>
              </div>
              <select
                value={numHeads}
                onChange={(e) => setNumHeads(Number(e.target.value))}
                className="w-full bg-black/30 border border-white/10 text-white text-xs rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-cyan-400 font-mono"
              >
                {[4, 8, 12, 16, 24, 32].map(h => {
                  const cleanDivide = embedDim % h === 0;
                  return (
                    <option key={h} value={h} disabled={!cleanDivide} className="bg-[#050508] text-white">
                      {h} Heads {cleanDivide ? `(head_dim: ${embedDim / h})` : '⚠️ Indivisible'}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-white/50 mb-1">
                <span>Encoder Depth (Layers)</span>
                <span className="text-cyan-400 font-bold">{layers} Layers</span>
              </div>
              <input
                type="range"
                min="2"
                max="24"
                step="2"
                value={layers}
                onChange={(e) => setLayers(Number(e.target.value))}
                className="w-full accent-cyan-400 h-1 bg-white/10 rounded appearance-none cursor-pointer"
              />
              <span className="text-[9px] font-mono text-white/40">Number of stacked self-attention block layers.</span>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-white/50 mb-1">
                <span>MLP expansion ratio</span>
                <span className="text-cyan-400 font-bold">{mlpRatio}×</span>
              </div>
              <input
                type="range"
                min="2"
                max="6"
                step="1"
                value={mlpRatio}
                onChange={(e) => setMlpRatio(Number(e.target.value))}
                className="w-full accent-cyan-400 h-1 bg-white/10 rounded appearance-none cursor-pointer"
              />
              <span className="text-[9px] font-mono text-white/40">MLP Hidden Dim = dim * ratio ({embedDim * mlpRatio} dim)</span>
            </div>
          </div>
        </div>

        {/* Real-Time Parameter Counter */}
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-3 flex gap-1">
            <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-ping"></span>
            <span className="h-1.5 w-1.5 bg-cyan-400 rounded-full"></span>
          </div>

          <h3 className="text-xs font-semibold text-white uppercase tracking-widest mb-4 font-mono flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-cyan-400" />
            Parameter Profile Report
          </h3>

          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center text-xs py-1.5 border-b border-white/5">
              <span className="font-mono text-white/50">1. Patch Embed Projection:</span>
              <span className="font-mono text-white font-bold">{displayFormatNumber(patchEmbedWeights)}</span>
            </div>

            <div className="flex justify-between items-center text-xs py-1.5 border-b border-white/5">
              <span className="font-mono text-white/50">2. Positional Embeddings:</span>
              <span className="font-mono text-white font-bold">{displayFormatNumber(posEmbedWeights)}</span>
            </div>

            <div className="flex justify-between items-center text-xs py-1.5 border-b border-white/5">
              <span className="font-mono text-white/50">3. Single Block Layer Size:</span>
              <span className="font-mono text-white font-bold">{displayFormatNumber(blockWeights)}</span>
            </div>

            <div className="flex justify-between items-center text-xs py-1.5 border-b border-white/5">
              <span className="font-mono text-white/50">4. Sum of stacked Blocks ({layers}L):</span>
              <span className="font-mono text-white font-bold">{displayFormatNumber(totalEncoderWeights)}</span>
            </div>

            <div className="flex justify-between items-center text-xs py-1.5 border-b border-white/5">
              <span className="font-mono text-white/50">5. Classification Head (1K):</span>
              <span className="font-mono text-white font-bold">{displayFormatNumber(clsHeadWeights)}</span>
            </div>

            <div className="flex justify-between items-center bg-cyan-950/20 border border-cyan-500/20 rounded-xl p-3.5 mt-3">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">Total ViT Parameters:</span>
              <span className="text-md font-mono font-black text-white">{displayFormatNumber(totalParams)} params</span>
            </div>
          </div>
        </div>

        {/* ViT Hardware Requirements */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-xs flex gap-3 text-white/70 leading-relaxed font-normal">
          <Cpu className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-white block mb-1">Architecture Profile Equivalent</span>
            This configuration equates to <b>{totalParams > 3e8 ? 'ViT-Large (ViT-L)' : totalParams > 1e8 ? 'ViT-Base (ViT-B)' : 'ViT-Small (ViT-S)'}</b> model footprint, using approximately <b className="text-cyan-300">{(totalParams * 4 / (1024 * 1024)).toFixed(1)} MB</b> of FP32 GPU RAM memory to hold states during active inference.
          </div>
        </div>
      </div>

      {/* Code Viewer Panel */}
      <div className="xl:col-span-8 flex flex-col bg-[#050508] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
        <div className="bg-black/40 backdrop-blur-md border-b border-white/10 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Code className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono font-semibold text-white/70">vit_model.py — PyTorch Implementation</span>
          </div>
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 bg-red-500/50 rounded-full"></span>
            <span className="h-2.5 w-2.5 bg-yellow-500/50 rounded-full"></span>
            <span className="h-2.5 w-2.5 bg-cyan-500/50 rounded-full animate-pulse"></span>
          </div>
        </div>

        {/* PyTorch Code Syntax Box */}
        <div className="overflow-auto max-h-[580px] p-4 text-[12px] font-mono bg-black/25 text-white/80 leading-snug select-text">
          <pre className="text-left w-full whitespace-pre font-mono">
            <code>{getPytorchCode()}</code>
          </pre>
        </div>

        {/* Bottom Interactive Notice */}
        <div className="bg-white/5 border-t border-white/10 p-3.5 flex items-center gap-2 text-white/50 text-[11px] font-sans">
          <Brain className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
          <span>
            <b>Interactive Code Injector</b>: Sliding sidebar hyperparameters immediately recompiles values inside block interfaces below. Copy this safe PyTorch implementation directly!
          </span>
        </div>
      </div>
    </div>
  );
}
