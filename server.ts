import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Set up server-side Gemini client
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    })
  : null;

// Configure body-parser limit for base64 image uploads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Express v4/v5 - API routes FIRST before client handlers
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", firebaseSupport: false, geminiAvailable: !!ai });
});

// Endpoint: Vision Transformer Image Recognition & Simulation
app.post("/api/analyze-image", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY environment variable is not configured on the server. Please add it to your secrets.",
      });
    }

    const { base64Image, mimeType, imageSize, patchSize } = req.body;
    if (!base64Image) {
      return res.status(400).json({ error: "Missing base64Image data in request body." });
    }

    const cleanedBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const promptText = `
      You are simulating a modern Vision Transformer (ViT) model (specifically ViT-B/16 or ViT-L/16) pre-trained on ImageNet-21k and fine-tuned on ImageNet-1k.
      Underneath, we subdivide input images into key non-overlapping patches of sizes ${patchSize || 16}x${patchSize || 16} on a target resolution of ${imageSize || 224}x${imageSize || 224}.
      
      Look closely at the attached image and execute:
      1. Classify the main object with high accuracy.
      2. Construct simulated results of the Multi-Head Self-Attention (MHSA) layer mechanism.
      3. Tell us which spatial coordinates (divided as an grid of equal rows and columns) the self-attention weights would focus on (high activation areas: edges, eyes, contrast gaps, key textures). The number of grid rows and columns is imageSize / patchSize = ${Math.round((imageSize || 224) / (patchSize || 16))}.
      Deliver a JSON response adhering EXACTLY to this schema structure:
      {
        "predictedClass": "The exact name of the object",
        "confidence": 0.94,
        "topK": [
          { "className": "Class 1", "probability": 0.94 },
          { "className": "Class 2", "probability": 0.04 },
          { "className": "Class 3", "probability": 0.02 }
        ],
        "attentionAnalysis": {
          "globalFocus": "High level summary of which features the transformer model concentrated on to classify this.",
          "headBehaviors": [
            { "headId": 1, "headType": "Local Edge/Contour Head", "focusDescription": "Focused primarily on the sharp high-contrast boundary of the subject." },
            { "headId": 2, "headType": "Texture & Patterns Detector", "focusDescription": "Captured repeated details and pixel frequencies of the center textures." },
            { "headId": 3, "headType": "Global Context Aggregator", "focusDescription": "Interpreted the relationship between the foreground subject and the blurred background." },
            { "headId": 4, "headType": "Semantic Object Head", "focusDescription": "Located highly diagnostic parts of the object (e.g. eyes, face, wheels, wings)." }
          ]
        },
        "attentionHighlights": [
          { "x": 3, "y": 4, "weight": 0.95 },
          { "x": 4, "y": 4, "weight": 0.88 }
        ]
      }

      Provide a list of 8-15 coordinate highlights (with x and y positions representing indices from 0 to ${Math.round((imageSize || 224) / (patchSize || 16)) - 1}, and weight from 0.0 to 1.0) highlighting where the Attention Maps would show peak activations on that grid.
    `;

    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: cleanedBase64,
      },
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [imagePart, { text: promptText }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            predictedClass: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            topK: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  className: { type: Type.STRING },
                  probability: { type: Type.NUMBER },
                },
                required: ["className", "probability"],
              },
            },
            attentionAnalysis: {
              type: Type.OBJECT,
              properties: {
                globalFocus: { type: Type.STRING },
                headBehaviors: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      headId: { type: Type.INTEGER },
                      headType: { type: Type.STRING },
                      focusDescription: { type: Type.STRING },
                    },
                    required: ["headId", "headType", "focusDescription"],
                  },
                },
              },
              required: ["globalFocus", "headBehaviors"],
            },
            attentionHighlights: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  x: { type: Type.INTEGER },
                  y: { type: Type.INTEGER },
                  weight: { type: Type.NUMBER },
                },
                required: ["x", "y", "weight"],
              },
            },
          },
          required: ["predictedClass", "confidence", "topK", "attentionAnalysis", "attentionHighlights"],
        },
      },
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error analyzing image:", error);
    res.status(500).json({ error: error.message || "Failed to analyze the image." });
  }
});

// Endpoint: Recruiter Developer Q&A AI Engine
app.post("/api/recruiter-qa", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY environment variable is not configured. Please configure it in your Secrets panel.",
      });
    }

    const { messages, userQuestion } = req.body;
    if (!userQuestion) {
      return res.status(400).json({ error: "Missing userQuestion parameter." });
    }

    const instructions = `
      You are acting as an elite Deep Learning & Computer Vision engineering assistant representing the candidate, Anand Dubey, who created the "Vision Transformers" repository and built this interactive showcase app.
      Your goal is to answer technical questions from recruiters, company representatives, or engineering managers with incredible depth, absolute technical correctness, and professional polish.
      
      Keep answers detailed, informative, and mathematically grounded.
      Highlight these essential ViT topics when answering relevant questions:
      - Patch Projection: How a 2D image X of size (H, W, C) is flattened into a 2D grid of patches of size N x (P^2 * C).
      - Inductive Bias: Contrast CNNs (highly local inductive biases: translation equivariance, locality) vs ViTs (no built-in spatial bias, learns global relationships from scratch, outperforming CNNs with massive datasets).
      - Multi-Head Self-Attention (MHSA): Q, K, V mechanism with scaling factor 1 / sqrt(d_k), leading to O(N^2) complexity with sequence representation.
      - Positional Embeddings: Why they are absolutely required to restore spatial order because the transformer model is fundamentally permutation-invariant.
      - Training Protocols: Use of warmups, cosine learning schedulers, heavy data augs (Mixup, CutMix, RandAugment) to prevent overfitting.
      
      Always speak about Anand as the capable Deep Learning engineer who understands these architectures deeply and implements them cleanly in PyTorch (as shown in this repository and portfolio). Keep the tone professional, objective, and supportive.
    `;

    const contents = [
      { role: "user", parts: [{ text: instructions }] },
    ];

    if (messages && messages.length > 0) {
      messages.forEach((msg: any) => {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        });
      });
    }

    contents.push({
      role: "user",
      parts: [{ text: userQuestion }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("QA Engine Error:", error);
    res.status(500).json({ error: error.message || "An error occurred with the AI assistant." });
  }
});

// Start integration server middleware or static directory fallback
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode setup with Vite
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static builds serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Vite/Express Server] Running at http://localhost:${PORT}`);
  });
}

bootstrap();
