import express from "express";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/search", async (req, res) => {
    const { query } = req.body;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Search for real, active startups or companies based on this query: "${query}". 
        Return a list of at least 5-8 companies with their details. 
        Focus on high-growth startups if applicable.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                industry: { type: Type.STRING },
                stage: { type: Type.STRING, description: "Seed, Series A, Series B, etc." },
                location: { type: Type.STRING },
                foundedYear: { type: Type.INTEGER },
                website: { type: Type.STRING },
                signals: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Growth signals like 'Recent funding', 'Hiring surge', 'New product launch'"
                },
                lastFunding: { type: Type.STRING }
              },
              required: ["id", "name", "description", "industry", "stage", "location", "website"]
            }
          }
        }
      });
      res.json(JSON.parse(response.text || "[]"));
    } catch (error) {
      console.error("Search error:", error);
      res.status(500).json({ error: "Failed to search companies" });
    }
  });

  app.post("/api/enrich", async (req, res) => {
    const { company } = req.body;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Perform an AI enrichment/scraping for the company: "${company.name}" (${company.website}).
        Find and return:
        1. Summary: 1-2 sentences summarizing the company.
        2. What they do: 3-6 bullet points describing their products/services.
        3. Keywords: 5-10 descriptive keywords.
        4. Derived Signals: 2-4 signals inferred from their pages (e.g., "Careers page exists", "Recent blog post", "Changelog present").
        5. Sources: List the exact URLs you scraped to find this info.
        6. Tech stack (e.g., React, AWS, Python, etc.)
        7. Hiring trends (are they hiring for engineering, sales, etc.?)
        8. Founder insights (who are they, what is their background?)
        9. Top 3 competitors.
        10. Vercel Signal: Check if they use Vercel for hosting/deployments or have any public Vercel-related activity.
        11. Timeline: A list of 3-5 key historical events for the company with approximate dates.
        Use real-time data. Current time is 2026-02-25.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              enrichedSummary: { type: Type.STRING },
              whatTheyDo: { type: Type.ARRAY, items: { type: Type.STRING } },
              keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              derivedSignals: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    signal: { type: Type.STRING },
                    description: { type: Type.STRING }
                  }
                }
              },
              enrichmentSources: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    url: { type: Type.STRING },
                    timestamp: { type: Type.STRING }
                  }
                }
              },
              techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
              hiringTrends: { type: Type.STRING },
              founderInsights: { type: Type.STRING },
              competitors: { type: Type.ARRAY, items: { type: Type.STRING } },
              vercelSignal: { type: Type.STRING },
              timeline: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    date: { type: Type.STRING },
                    event: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });
      
      const data = JSON.parse(response.text || "{}");
      if (data.enrichmentSources) {
        data.enrichmentSources = data.enrichmentSources.map((s: any) => ({
          ...s,
          timestamp: s.timestamp || new Date().toISOString()
        }));
      }
      res.json(data);
    } catch (error) {
      console.error("Enrichment error:", error);
      res.status(500).json({ error: "Failed to enrich company" });
    }
  });

  app.post("/api/deep-dive", async (req, res) => {
    const { companyName } = req.body;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide a detailed VC-style deep dive for the company: "${companyName}". 
        Include:
        1. Market Opportunity
        2. Competitive Landscape
        3. Recent News/Signals
        4. Potential Risks
        5. Why it's a "breakout" candidate.
        Use Markdown formatting.`,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });
      res.json({ text: response.text || "No deep dive available." });
    } catch (error) {
      console.error("Deep dive error:", error);
      res.status(500).json({ error: "Failed to generate deep dive" });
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
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile("dist/index.html", { root: "." });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
