import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import stringSimilarity from "string-similarity";
import { spawn } from "child_process";
import axios from "axios";
import * as cheerio from "cheerio";

const AYURVEDA_KEYWORDS = [
  "ayurveda","herb","dosha","yoga","turmeric","ginger","immunity","remedy",
  "treatment","ayurvedic","triphala","honey","milk","oil","meditation",
  "panchakarma","cold","sardi","cough","fever","digestion","skin","hair",
  "obesity","joint","stress","sleep","constipation","migraine","liver",
  "eye","diabetes","heart","blood","cholesterol","bp","blood pressure",
  "satvik","diet","food","meal","healthy"
];
const AYURVEDA_THRESHOLD = 0.4;

function isAyurvedaQuery(query) {
  const words = query.toLowerCase().trim().split(/\s+/);
  for (const word of words) {
    const bestMatch = stringSimilarity.findBestMatch(word, AYURVEDA_KEYWORDS);
    if (bestMatch.bestMatch.rating >= AYURVEDA_THRESHOLD) return true;
  }
  return false;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
app.use(cors());
app.use(express.json());

const ayurvedaData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "ayurveda.json"), "utf8")
);

const FUZZY_THRESHOLD = 0.5;

function normalize(str) {
  return (str || "").toLowerCase().trim();
}

async function scrapeWikipedia(query) {
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&utf8=&format=json`;
    const searchRes = await axios.get(searchUrl);

    if (
      searchRes.data &&
      searchRes.data.query &&
      searchRes.data.query.search.length > 0
    ) {
      const title = searchRes.data.query.search[0].title;

      const pageUrl = `https://en.wikipedia.org/wiki/${encodeURIComponent(
        title
      )}`;
      const { data } = await axios.get(pageUrl);
      const $ = cheerio.load(data);
      const firstPara = $("p")
        .filter((i, el) => $(el).text().trim().length > 50)
        .first()
        .text()
        .trim();

      return firstPara || null;
    }
    return null;
  } catch (err) {
    console.error("Scraping error:", err);
    return null;
  }
}

app.post("/api/chat", async (req, res) => {
  const { question } = req.body;
  const userQuery = normalize(question);
  const isAyurveda = isAyurvedaQuery(question);

  if (isAyurveda) {
    for (const item of ayurvedaData) {
      if (stringSimilarity.compareTwoStrings(userQuery, normalize(item.question)) > FUZZY_THRESHOLD) {
        return res.json({ answer: item.answer });
      }
      if (item.keywords) {
        for (const kw of item.keywords) {
          if (stringSimilarity.compareTwoStrings(userQuery, normalize(kw)) > FUZZY_THRESHOLD) {
            return res.json({ answer: item.answer });
          }
        }
      }
    }
  }

  const scrapedAnswer = await scrapeWikipedia(question);
  if (scrapedAnswer) {
    return res.json({ answer: scrapedAnswer });
  }

  try {
    const pythonProcess = spawn("python", [
      path.join(__dirname, "local_ai.py"),
      question,
    ]);

    let result = "";
    pythonProcess.stdout.on("data", (data) => {
      result += data.toString();
    });

    pythonProcess.on("close", () => {
      if (!result.trim()) {
        result = `In Ayurveda, you may consult a practitioner for guidance regarding: "${question}"`;
      }
      res.json({ answer: result.trim() });
    });
  } catch (err) {
    console.error("local_ai.py error:", err);
    res.json({
      answer: `In Ayurveda, you may consult a practitioner for guidance regarding: "${question}"`
    });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`✅ Ayurveda chatbot running on port ${PORT}`)
);
