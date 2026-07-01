import { GoogleGenAI, Type } from "@google/genai";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const geminiApiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;
if (geminiApiKey) {
  aiClient = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
} else {
  console.warn(
    "Warning: GEMINI_API_KEY is not defined in the environment. " +
    "The autocorrect functionality will return mock suggestions. " +
    "Please define it in your Secrets / Env panel."
  );
}

const app = express();
const PORT = 3000;

app.use(express.json());
app.post("/api/autocorrect", async (req, res): Promise<any> => {
  const { text, mode = "standard" } = req.body;

  if (!text || text.trim().length === 0) {
    return res.json({
      originalText: "",
      correctedText: "",
      corrections: [],
      readabilityScore: "N/A",
      toneAnalysis: "No text provided",
      healthScore: 100,
    });
  }

  if (!aiClient) {
    const wordCount = text.split(/\s+/).filter(Boolean).length;
    return res.json({
      originalText: text,
      correctedText: text,
      corrections: [
        {
          id: "missing-api-key",
          original: "GEMINI_API_KEY",
          corrected: "set the server secret",
          type: "style",
          explanation: "Set GEMINI_API_KEY in the server environment to enable live AI corrections.",
          startIndex: 0
        },
      ],
      readabilityScore: wordCount > 10 ? "Standard" : "Easy to read",
      toneAnalysis: "A friendly reminder about configuration setup",
      healthScore: 85,
    });
  }

  try {
    const systemInstruction = `${buildSystemInstruction(mode)} Return separate, non-overlapping corrections with exact replacements and short explanations.`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Input text to analyze and correct:
"""
${text}
"""`,
      config: {
        systemInstruction,
        // Enforce JSON output format with a precise schema.
        // This is highly recommended for stable application integration!
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            originalText: { 
              type: Type.STRING, 
              description: "The unaltered original text provided by the user." 
            },
            correctedText: { 
              type: Type.STRING, 
              description: "The full corrected/improved text output." 
            },
            corrections: {
              type: Type.ARRAY,
              description: "A list of discrete corrections made to the original text. Keep corrections focused on individual words or phrases rather than whole sentences.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { 
                    type: Type.STRING, 
                    description: "A unique ID for this correction (e.g., 'corr-1', 'corr-2')." 
                  },
                  original: { 
                    type: Type.STRING, 
                    description: "The exact substring of incorrect/imperfect text in the original." 
                  },
                  corrected: { 
                    type: Type.STRING, 
                    description: "The corrected or improved replacement string." 
                  },
                  type: { 
                    type: Type.STRING, 
                    description: "The category of change: spelling, grammar, punctuation, style, or fluency." 
                  },
                  explanation: { 
                    type: Type.STRING, 
                    description: "A brief, beginner-friendly explanation of why the change was recommended." 
                  },
                  startIndex: { 
                    type: Type.INTEGER, 
                    description: "The estimated 0-indexed character position where the original substring starts (optional)." 
                  },
                },
                required: ["id", "original", "corrected", "type", "explanation"],
              },
            },
            readabilityScore: { 
              type: Type.STRING, 
              description: "A brief estimate of readability (e.g., 'Easy', 'Intermediate', 'Advanced')." 
            },
            toneAnalysis: { 
              type: Type.STRING, 
              description: "A 1-sentence description of the resulting tone." 
            },
            healthScore: { 
              type: Type.INTEGER, 
              description: "A score from 0 (many errors) to 100 (flawless) based on grammar health." 
            },
          },
          required: [
            "originalText",
            "correctedText",
            "corrections",
            "readabilityScore",
            "toneAnalysis",
            "healthScore",
          ],
        },
      },
    });

    const resultJson = response.text;
    if (!resultJson) {
      throw new Error("No response text received from the Gemini model.");
    }

    const parsedData = JSON.parse(resultJson.trim());
    res.json(parsedData);

  } catch (error: any) {
    console.error("Error during Gemini processing:", error);
    res.status(500).json({
      error: "Failed to process text. See server logs for details.",
      details: error.message || String(error),
    });
  }
});

async function configureFrontend() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting Vite in middleware mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving compiled static assets from /dist...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Autocorrect server running at http://localhost:${PORT}`);
  });
}

configureFrontend();
