import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API route for Live News
  app.get("/api/news", async (req, res) => {
    try {
      const gNewsUrl = "https://news.google.com/rss/search?q=%ED%95%9C%EC%9A%B0&hl=ko&gl=KR&ceid=KR:ko";
      const newsRes = await fetch(gNewsUrl);
      const xml = await newsRes.text();
      
      const itemRegex = /<item>([\s\S]*?)<\/item>/g;
      const titleRegex = /<title>([\s\S]*?)<\/title>/;
      const linkRegex = /<link>([\s\S]*?)<\/link>/;
      const dateRegex = /<pubDate>([\s\S]*?)<\/pubDate>/;

      let match;
      const results = [];
      
      while ((match = itemRegex.exec(xml)) !== null && results.length < 10) {
        const itemXml = match[1];
        let title = (titleRegex.exec(itemXml)?.[1] || "").replace(/(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?/g, '$1').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
        let link = linkRegex.exec(itemXml)?.[1] || "";
        let dateStr = dateRegex.exec(itemXml)?.[1] || "";
        
        let date = "";
        try {
          if (dateStr) date = new Date(dateStr).toISOString().split('T')[0];
        } catch(e) { date = dateStr; }

        const fallbacks = [
          "https://upload.wikimedia.org/wikipedia/commons/2/29/Hanu_4.jpg",
          "https://upload.wikimedia.org/wikipedia/commons/6/60/Standing-rib-roast.jpg",
          "https://upload.wikimedia.org/wikipedia/commons/8/8c/Cow_%28Fleckvieh_breed%29_Oeschinensee_Slaunger_2009-07-07.jpg",
          "https://upload.wikimedia.org/wikipedia/commons/8/86/PivotWithDrops.JPG",
          "https://upload.wikimedia.org/wikipedia/commons/c/c9/Church_Farm%2C_Stockton%2C_Norfolk_-_geograph.org.uk_-_1968544.jpg"
        ];
        let image = fallbacks[results.length % fallbacks.length];
        if (link) {
          try {
            const articleRes = await fetch(link, { redirect: "follow", headers: { "User-Agent": "Mozilla/5.0" } });
            const articleHtml = await articleRes.text();
            const ogImgMatch = articleHtml.match(/<meta\s+(?:property|name)=["'](?:og:image|twitter:image)["']\s+content=["'](.*?)["']/i);
            if (ogImgMatch && ogImgMatch[1]) {
              image = ogImgMatch[1].replace(/&amp;/g, '&');
            }
          } catch (err) {
            console.error("Failed to fetch image for", link, err);
          }
        }
        
        // Improve titles (remove the trailing " - Source" mostly)
        title = title.split(" - ")[0] || title;
        
        results.push({
          id: results.length + 1,
          title,
          url: link,
          date,
          image
        });
      }
      
      res.json({ news: results });
    } catch (err: any) {
      console.error("News API Error:", err);
      res.status(500).json({ error: "Failed to fetch news" });
    }
  });

  // API route for Gemini
  app.post("/api/summarize-news", async (req, res) => {
    try {
      const { texts } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is missing" });
      }

      const ai = new GoogleGenAI({ apiKey });
      
      const prompt = `다음은 오늘 주요 축산/농업 뉴스 헤드라인입니다. 이 소식들을 블루 로봇 소인 '티차장'의 말투(친근하면서도 전문적이고, "~이소", "~하소" 체를 가볍게 사용하는 톤)로 3줄 요약해줘.\n\n뉴스들:\n${texts.join("\n")}`;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });

      res.json({ result: response.text });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({ error: error.message || "Failed to generate summary" });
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
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
