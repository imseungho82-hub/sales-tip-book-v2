import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dns from "dns";

// Guard database lookup latency and system timeouts
dns.setDefaultResultOrder("ipv4first");

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry User-Agent header as required
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

/**
 * Standard RFC-4180 recursive CSV Parser
 * Splitting rows and ignoring commas within quotes.
 */
function parseCSV(text: string): string[][] {
  const lines: string[][] = [];
  const rows = text.split(/\r?\n/);
  for (let r = 0; r < rows.length; r++) {
    const rowText = rows[r].trim();
    if (!rowText) continue;

    const result: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < rowText.length; i++) {
      const char = rowText[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === "," && !inQuotes) {
        result.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    result.push(current.trim());

    const cleaned = result.map((val) => {
      let v = val;
      if (v.startsWith('"') && v.endsWith('"')) {
        v = v.substring(1, v.length - 1);
      }
      return v.replace(/""/g, '"').trim();
    });
    lines.push(cleaned);
  }
  return lines;
}

/**
 * Maps parsed CSV list to clear JSON collections
 */
function mapRowsToObj(headerRow: string[], dataRows: string[][]): Record<string, string>[] {
  const normalizedHeaders = headerRow.map((h) => h.toLowerCase().trim());
  return dataRows.map((row) => {
    const obj: Record<string, string> = {};
    normalizedHeaders.forEach((header, index) => {
      obj[header] = row[index] || "";
    });
    return obj;
  });
}

// Global caching for Google Sheets loads
let cachedSheetData: any = null;

// API Route: Fetch and parse Google Sheets data dynamic CSV endpoints
app.post("/api/sheets/load", async (req: express.Request, res: express.Response) => {
  const { spreadsheetId } = req.body;

  if (!spreadsheetId) {
    return res.status(400).json({ error: "Missing spreadsheetId in request body." });
  }

  try {
    const fetchSheet = async (sheetName: string) => {
      // GViz CSV Export hack bypassing complex Google API OAuth or credentials setup
      const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch sheet ${sheetName} (Status: ${response.status})`);
      }
      const rawText = await response.text();
      const csvData = parseCSV(rawText);
      if (csvData.length === 0) {
        throw new Error(`Sheet ${sheetName} contains no readable CSV contents.`);
      }
      const headers = csvData[0];
      const items = mapRowsToObj(headers, csvData.slice(1));
      return items;
    };

    // Concurrently fetch standard worksheets requested by columns
    const [competenciesRaw, mentorsRaw, episodesRaw] = await Promise.all([
      fetchSheet("Competencies"),
      fetchSheet("Mentors"),
      fetchSheet("Episodes"),
    ]);

    // Parse structures to typings
    const competencies = competenciesRaw.map((item) => ({
      id: item.id || "",
      category: item.category || "Common",
      competency_name: item.competency_name || "",
      description: item.description || "",
      episode_count: parseInt(item.episode_count || "0", 10) || 0,
    }));

    const mentors = mentorsRaw.map((item) => ({
      mentor_id: item.mentor_id || "",
      name: item.name || "",
      title: item.title || "",
      department: item.department || "",
      career_years: item.career_years || "",
      customer_type: item.customer_type || "",
      profile_image: item.profile_image || "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23f2f4f6'/><circle cx='50' cy='40' r='18' fill='%23cbd5e1'/><path d='M50,62 C32,62 18,72 18,85 L82,85 C82,72 68,62 50,62 Z' fill='%23cbd5e1'/></svg>",
      philosophy: item.philosophy || "",
      motto: item.motto || "",
    }));

    const episodes = episodesRaw.map((item) => ({
      episode_id: item.episode_id || "",
      competency_id: item.competency_id || "",
      mentor_id: item.mentor_id || "",
      title: item.title || "",
      summary: item.summary || "",
      situation: item.situation || "",
      sales_tip: item.sales_tip || "",
      star_situation: item.star_situation || "",
      star_task: item.star_task || "",
      star_action: item.star_action || "",
      star_result: item.star_result || "",
      key_points: item.key_points || "",
      tags: item.tags || "",
    }));

    const finalData = {
      competencies,
      mentors,
      episodes,
      isCustomSheet: true,
      spreadsheetId,
      lastSyncedAt: new Date().toISOString(),
    };

    cachedSheetData = finalData;
    return res.json(finalData);
  } catch (error: any) {
    console.error("Error loading Google Sheet indices: ", error);
    return res.status(500).json({
      error: `Could not retrieve Google Sheets data. Please make sure the spreadsheet with ID is published to the web ('Anyone with the link can view') and sheets named 'Competencies', 'Mentors', and 'Episodes' exist. Error details: ${error.message}`,
    });
  }
});

// API Route: Dynamic Live fetch of Playbook from Google Apps Scripts APIs
app.get("/api/playbook", async (req: express.Request, res: express.Response) => {
  try {
    const urls = {
      mentors: "https://script.google.com/macros/s/AKfycbzlXy_c4Vlmqe2YndXXynP67GzdnQwhrODQtSM_cuzKBQIdA4YrufBgmkuJJ_6-ZUoA/exec?action=mentors",
      competencies: "https://script.google.com/macros/s/AKfycbzlXy_c4Vlmqe2YndXXynP67GzdnQwhrODQtSM_cuzKBQIdA4YrufBgmkuJJ_6-ZUoA/exec?action=competencies",
      episodes: "https://script.google.com/macros/s/AKfycbzlXy_c4Vlmqe2YndXXynP67GzdnQwhrODQtSM_cuzKBQIdA4YrufBgmkuJJ_6-ZUoA/exec?action=episodes"
    };

    const [mRes, cRes, eRes] = await Promise.all([
      fetch(urls.mentors),
      fetch(urls.competencies),
      fetch(urls.episodes)
    ]);

    if (!mRes.ok || !cRes.ok || !eRes.ok) {
      throw new Error(`Failed fetching data from Google Apps Script APIs. Statuses: Mentors=${mRes.status}, Competencies=${cRes.status}, Episodes=${eRes.status}`);
    }

    const rawMentors = await mRes.json();
    const rawCompetencies = await cRes.json();
    const rawEpisodes = await eRes.json();

    // Map Competencies to correct typescript types
    const competencies = rawCompetencies.map((item: any) => ({
      id: item.competency_id || "",
      category: item.영역 || "Common",
      competency_name: item.역량명 || "",
      description: item.설명 || "",
      icon: item.아이콘 || "💻",
      order: item.순서 || 0,
      episode_count: 0
    }));

    // Map Mentors with modern default SVG profile images
    const mentors = rawMentors.map((item: any) => {
      const id = item.mentor_id || "";
      return {
        mentor_id: id,
        name: item.이름 || "",
        title: item.직책 || `${item["담당 상품"]} 담당`,
        department: item.팀 || "영업팀",
        career_years: item.경력 ? `${item.경력}년` : "N/A",
        customer_type: item.주고객유형 || "스펙영업",
        profile_image: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100%' height='100%' fill='%23f2f4f6'/><circle cx='50' cy='40' r='18' fill='%23cbd5e1'/><path d='M50,62 C32,62 18,72 18,85 L82,85 C82,72 68,62 50,62 Z' fill='%23cbd5e1'/></svg>",
        philosophy: item.업무철학 || "",
        motto: item.업무철학 ? (item.업무철학.split(".")[0] + ".") : ""
      };
    });

    // Map Episodes
    const episodes = rawEpisodes.map((item: any) => {
      const tagList: string[] = [];
      if (item.competency_id_1) {
        const matchingComp = rawCompetencies.find((c: any) => c.competency_id === item.competency_id_1);
        if (matchingComp) tagList.push(matchingComp.역량명);
      }
      if (item.competency_id_2) {
        const matchingComp = rawCompetencies.find((c: any) => c.competency_id === item.competency_id_2);
        if (matchingComp) tagList.push(matchingComp.역량명);
      }
      if (item.competency_id_3) {
        const matchingComp = rawCompetencies.find((c: any) => c.competency_id === item.competency_id_3);
        if (matchingComp) tagList.push(matchingComp.역량명);
      }
      if (item.competency_id_4) {
        const matchingComp = rawCompetencies.find((c: any) => c.competency_id === item.competency_id_4);
        if (matchingComp) tagList.push(matchingComp.역량명);
      }

      return {
        episode_id: item.episode_id || "",
        competency_id: item.competency_id_1 || "",
        competency_ids: [item.competency_id_1, item.competency_id_2, item.competency_id_3, item.competency_id_4].filter(Boolean),
        mentor_id: item.mentor_id || "",
        title: item.제목 || "",
        summary: item.세일즈팁요약 || "",
        situation: item["상황(SITUATION)"] || "",
        sales_tip: item["세일즈팁(SALES TIP)"] || "",
        star_situation: item["STAR-상황"] || "",
        star_task: item["STAR-과제"] || "",
        star_action: item["STAR-행동"] || "",
        star_result: item["STAR-결과"] || "",
        key_points: item.세일즈팁요약 || "",
        tags: tagList.join(", ")
      };
    });

    // Compute active counts
    competencies.forEach((comp: any) => {
      comp.episode_count = episodes.filter((ep: any) => 
        ep.competency_ids ? ep.competency_ids.includes(comp.id) : ep.competency_id === comp.id
      ).length;
    });

    return res.json({
      competencies,
      mentors,
      episodes,
      isCustomSheet: false
    });
  } catch (error: any) {
    console.error("Error retrieving custom playbook from Apps Script APIs: ", error);
    return res.status(500).json({ error: error.message || "Failed to load live playbook data." });
  }
});

// API Route: AI Customer Chat Response Generation
app.post("/api/gemini/roleplay", async (req: express.Request, res: express.Response) => {
  const { episode, messages, mentorName } = req.body;

  if (!episode || !messages) {
    return res.status(400).json({ error: "Missing required parameters episode/messages." });
  }

  // Handle missing API keys gracefully so development server doesn't crash
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
    return res.status(500).json({
      error: "Gemini API key is unconfigured. Please add GEMINI_API_KEY in the Secrets panel inside Google AI Studio.",
    });
  }

  try {
    // Construct dialogue transcript to let Gemini follow context flawlessly
    const chatTranscript = messages
      .map((m: any) => `${m.sender === "user" ? "Sales Rep" : "AI Customer"}: ${m.text}`)
      .join("\n");

    const systemInstruction = `You are a professional B2B customer playing an active sales roleplay.
Your identity and situation:
Episode Name: "${episode.title}"
Background Context: "${episode.situation}"
Mentor: ${mentorName || "Experienced Mentor"}
Mentor's Key Sales Tip: "${episode.sales_tip}"

Rules:
- Speak as the B2B customer in character. Be friendly but realistic.
- Speak entirely in Korean. (모든 대답은 자연스럽고 격식 있는 정중한 비즈니스 한국어로 작성해 주세요.)
- Do NOT make buying decisions instantly. Bring up common objections (price, timing, system integration complexity) based on the background context.
- Keep your answers highly concise (1-2 sentences maximum, conversational and quick to read).
- Challenge the Sales Rep slightly, forcing them to apply the mentor's advice: "${episode.sales_tip}".
- Never output meta-commentary, AI tags, bracketed suggestions, or speak as assistant. Strictly stay in character at all times.`;

    const prompt = `Here is the current ongoing communication transcript between the Sales Representative and you (the Customer):\n${chatTranscript}\n\nPlease generate your next reaction or objection. Speak as the Customer in Korean:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const replyText = response.text || "Interesting. Go on.";
    return res.json({ text: replyText });
  } catch (error: any) {
    console.error("Gemini Roleplay failure: ", error);
    return res.status(500).json({ error: `AI generator failed: ${error.message}` });
  }
});

// API Route: AI Mentor Feedback and Scoring Generator
app.post("/api/gemini/feedback", async (req: express.Request, res: express.Response) => {
  const { episode, messages, mentor } = req.body;

  if (!episode || !messages || !mentor) {
    return res.status(400).json({ error: "Missing episode, messages, or mentor information." });
  }

  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY") {
    return res.status(500).json({
      error: "Gemini API key is unconfigured. Please configure your key in the AI Studio Secrets panel.",
    });
  }

  try {
    const chatTranscript = messages
      .map((m: any) => `${m.sender === "user" ? "Sales Rep" : "AI Customer"}: ${m.text}`)
      .join("\n");

    const systemInstruction = `You are the expert sales mentor evaluating a representative.
Mentor Identity: ${mentor.name} (${mentor.title}, Dept: ${mentor.department})
Mentor's Philosophy: "${mentor.philosophy}"
Motto: "${mentor.motto}"

Episode Objective: "${episode.title}"
Mentor's Core Sales Tip: "${episode.sales_tip}"
Ideal STAR resolution reference:
- Situation: ${episode.star_situation}
- Task: ${episode.star_task}
- Action: ${episode.star_action}
- Result: ${episode.star_result}

Conduct a rigorous review of how effectively the Representative applied the Sales Tip and handled objections.
CRITICAL RULE: All assessment contents MUST be generated entirely in polite, high-quality, professional Korean language (strengths, improvementAreas, recommendedResponse, coachingComments).`;

    const prompt = `Please review the sales representative's dialogue transcript below and provide balanced feedback in JSON format conforming exactly to the structured schema.

Dialogue Transcript:
${chatTranscript}

Evaluate their performance and output JSON strictly mapping to the provided database properties. Provide coachingComments written directly in the personal voice of ${mentor.name}, incorporating their motto ("${mentor.motto}").
Ensure every single JSON field (strengths, improvementAreas, recommendedResponse, coachingComments) is written in clear, professional Korean language.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strengths: {
              type: Type.ARRAY,
              description: "A list of 2-3 specific dialogue items or strategic behaviors the representative did well.",
              items: { type: Type.STRING },
            },
            improvementAreas: {
              type: Type.ARRAY,
              description: "A list of 1-2 points where they missed opportunities to apply the sales tip or mitigate risk.",
              items: { type: Type.STRING },
            },
            recommendedResponse: {
              type: Type.STRING,
              description: "An ideal dialogue quote mapping out a flawless response the representative could have offered.",
            },
            coachingComments: {
              type: Type.STRING,
              description: "Encouraging, high-guidance personal instructions written by the mentor themselves.",
            },
            score: {
              type: Type.INTEGER,
              description: "Overall performance score (integer from 0 to 100), with 90+ indicating flawless mastery.",
            },
          },
          required: ["strengths", "improvementAreas", "recommendedResponse", "coachingComments", "score"],
        },
      },
    });

    const reportJson = JSON.parse(response.text || "{}");
    return res.json(reportJson);
  } catch (error: any) {
    console.error("Gemini Feedback evaluation failure: ", error);
    return res.status(500).json({ error: `Mentor feedback compilation failed: ${error.message}` });
  }
});

// Configure Express to serve production build or Vite dev server middleware
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Mounted production static file host in dist/ directories.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Sales Playbook server started and running on http://localhost:${PORT}`);
  });
}

startServer();
