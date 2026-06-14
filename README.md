# Vision Transformer Explorer

An immersive, interactive Vision Transformer (ViT) playground, dynamic PyTorch model parameter compiler, and expert deep learning recruiter QA hub showcasing the project repository by Anand Dubey.

## 🚀 One-Click Deploy to Render

You can easily deploy this full-stack application to [Render](https://render.com) using the custom Blueprint configuration.

### Deployment Walkthrough

1. **Push code to GitHub**:
   Export this code to your GitHub account (accomplished through the AI Studio top-right settings menu, or by downloading the ZIP and pushing to a fresh GitHub repository).

2. **Deploy on Render**:
   - Go to your [Render Dashboard](https://dashboard.render.com).
   - Click **New +** and select **Blueprint**.
   - Connect your GitHub repository containing this project.
   - Render will automatically read the `render.yaml` file and prepare the environment.

3. **Configure Environment Variables**:
   During setup, Render will prompt you for variables:
   - `GEMINI_API_KEY`: Paste your Google Gemini API key to power the AI Recruiter Q&A hub and self-attention description synthesizer. (Get an API key from [Google AI Studio](https://aistudio.google.com)).
   - `NODE_ENV`: Set to `production` (defaulted automatically).

4. **Launch**:
   Click **Apply** to build and launch your application! Your Vision Transformer Explorer will be live on a secure HTTPS URL.

---

## 🛠️ Tech Stack & Scripts

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion (animations)
- **Backend**: Express (Node.js) serving static production assets and proxying Gemini API streams
- **AI Core**: `@google/genai` SDK with Structured JSON outputs for attention mappings

### Scripts
- `npm run dev`: Connects a local server with HMR. Live at `localhost:3000`.
- `npm run build`: Bundles the production client-side React code and compiles the server entrypoint into a self-contained commonJS module (`dist/server.cjs`) using `esbuild`.
- `npm run start`: Starts the compiled CJS server natively.
