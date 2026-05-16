import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // AI Lighting Recommendations API
  app.post("/api/recommendations/lighting", async (req, res) => {
    const { species, roomType, ambientLight } = req.body;

    if (!species || !roomType) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `As a futuristic gardening AI, provide professional lighting recommendations for a ${species} plant located in a ${roomType} with ${ambientLight} ambient light. 
        Format your response as JSON with the following structure:
        {
          "advice": "Summary of advice",
          "idealLumens": "Recommend range (e.g. 2000-3000)",
          "photoperiod": "Recommended hours of light (e.g. 12-14 hours)",
          "spectrum": "Recommended spectrum focus (e.g. Full spectrum with blue peaks)",
          "placementAdvice": "Specific spot recommendation"
        }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              advice: { type: Type.STRING },
              idealLumens: { type: Type.STRING },
              photoperiod: { type: Type.STRING },
              spectrum: { type: Type.STRING },
              placementAdvice: { type: Type.STRING }
            },
            required: ["advice", "idealLumens", "photoperiod", "spectrum", "placementAdvice"]
          }
        }
      });

      const data = JSON.parse(response.text);
      res.json(data);
    } catch (error) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
