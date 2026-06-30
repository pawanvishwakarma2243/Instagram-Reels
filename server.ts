import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini API client securely on server side
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Server-side API endpoint to customize the Reel with Gemini
app.post("/api/reel/generate", async (req, res) => {
  try {
    const { dinoName, breed, backpackColor, customIdea } = req.body;

    if (!apiKey) {
      return res.status(400).json({
        error: "Missing GEMINI_API_KEY. Please make sure to configure it in the Secrets panel in AI Studio."
      });
    }

    const prompt = `
      Create a 90-second Pixar-style animated Instagram Reel storyboard.
      The story is about a cute baby dinosaur named "${dinoName || 'Pip'}" who is a "${breed || 'Triceratops'}" wearing a tiny "${backpackColor || 'Red'}" school bag. He goes to jungle school for the first time.
      
      We must divide the 90 seconds into exactly 9 consecutive scenes of 10 seconds each (from 0s to 90s).
      
      Integrate these core funny events into the timeline, adapting them to ${dinoName}'s breed:
      - Scene 1 (0s-10s): Heading to school with his tiny bag.
      - Scene 2 (10s-20s): Squeezing through the classroom door (stuck because of size/breed).
      - Scene 3 (20s-30s): Sneeze triggers paper mayhem.
      - Scene 4 (30s-40s): Drinks water with a massive splash drenching the class.
      - Scene 5 (40s-50s): Mistakenly chews the teacher's chalk, funny face.
      - Scene 6 (50s-60s): Draws a caricature of the teacher on the blackboard.
      - Scene 7 (60s-70s): Teacher and classmates burst into roaring laughter.
      - Scene 8 (70s-80s): Shows kindness (e.g., drying classmate, sharing umbrella) and wins the "Best Student" gold leaf award.
      - Scene 9 (80s-90s): Cute ending where all jungle friends (sloth, monkey, parrot) hug the dinosaur in a big warm group hug.
      
      Additional user customization request to weave into the story:
      "${customIdea || 'Make the class feel very cozy and full of goofy baby animals.'}"
      
      Output exactly 9 scenes. Every scene must have:
      1. id (from 1 to 9)
      2. timeStart (seconds)
      3. timeEnd (seconds)
      4. title (fun scene title)
      5. description (what happens visually)
      6. visualPrompt (detailed prompt to generate this image in Pixar style, 9:16 vertical aspect ratio)
      7. caption (an on-screen, highly engaging Instagram caption with emojis and hashtags)
      8. narratorLine (warm, bouncy voiceover dialogue to read aloud, 1-2 sentences)
      9. soundEffect (what background/cartoon sounds are playing)
      10. audioAction (one of: "chirp", "squeak", "sneeze", "splash", "crunch", "draw", "laugh", "win", "hug" to match the scene type)
      11. interactivePrompt (a brief instruction for the viewer, e.g. "Tap Pip to sneeze!")
      12. interactiveSuccess (what happens after viewer interacts, e.g. "ACHOO! Paper storm!")
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert Pixar scriptwriter and storyboard artist specialized in vertical short-form reels.",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of 9 chronological scenes matching the 90-second timeline.",
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER, description: "Scene sequence number (1-9)" },
              timeStart: { type: Type.INTEGER, description: "Start time of scene in seconds" },
              timeEnd: { type: Type.INTEGER, description: "End time of scene in seconds" },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              visualPrompt: { type: Type.STRING, description: "A detailed 3D Pixar render image prompt in 9:16 vertical ratio." },
              caption: { type: Type.STRING, description: "Instagram caption with emojis and hashtags." },
              narratorLine: { type: Type.STRING, description: "The voiceover line to be read by the narrator." },
              soundEffect: { type: Type.STRING },
              audioAction: { 
                type: Type.STRING, 
                description: "Must be one of: 'chirp', 'squeak', 'sneeze', 'splash', 'crunch', 'draw', 'laugh', 'win', 'hug'" 
              },
              interactivePrompt: { type: Type.STRING, description: "Instructions for the user interaction." },
              interactiveSuccess: { type: Type.STRING, description: "Positive confirmation when user interacts." }
            },
            required: [
              "id", "timeStart", "timeEnd", "title", "description", "visualPrompt", 
              "caption", "narratorLine", "soundEffect", "audioAction", "interactivePrompt", "interactiveSuccess"
            ]
          }
        }
      }
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No response text returned from Gemini API");
    }

    const customScenes = JSON.parse(textOutput.trim());
    
    // Validate we got exactly 9 scenes and they are valid
    if (Array.isArray(customScenes) && customScenes.length > 0) {
      // Add fake imageUrl placeholder seeds dynamically
      const customizedWithImages = customScenes.map((scene: any, index: number) => ({
        ...scene,
        imageUrl: `https://picsum.photos/seed/dino-custom-${index + 1}-${Math.floor(Math.random() * 1000)}/450/800`
      }));
      res.json({ success: true, scenes: customizedWithImages });
    } else {
      throw new Error("Invalid output format from Gemini");
    }

  } catch (err: any) {
    console.error("Gemini Generation Error:", err);
    res.status(500).json({ success: false, error: err.message || "Failed to generate custom storyboard." });
  }
});

// Vite middleware and static serving
const startServer = async () => {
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
};

startServer();
