import express from "express";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import "dotenv/config";

const app = express();
const port = process.env.PORT || 3001;
const geminiApiKey = process.env.GEMINI_API_KEY;

// Add JSON parsing middleware
app.use(express.json());

// Configure Vite middleware for React client - Đặt trước API routes
const vite = await createViteServer({
  server: { middlewareMode: true },
  appType: "custom",
});

// Test endpoint
app.get("/api/test", (req, res) => {
  res.json({ 
    message: "API is working", 
    geminiConfigured: !!geminiApiKey,
    timestamp: new Date().toISOString()
  });
});

// Test Gemini API key
app.get("/api/test-gemini", async (req, res) => {
  try {
    if (!geminiApiKey) {
      return res.status(400).json({ error: "GEMINI_API_KEY not configured" });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash?key=${geminiApiKey}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API test response:", errorText);
      return res.status(response.status).json({ 
        error: "Gemini API key test failed", 
        status: response.status,
        details: errorText
      });
    }

    const data = await response.json();
    res.json({ 
      message: "Gemini API key is valid", 
      model: data
    });
    
  } catch (error) {
    console.error("Gemini API test error:", error);
    res.status(500).json({ 
      error: "Failed to test Gemini API", 
      details: error.message 
    });
  }
});

// Gemini API endpoint for chat
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;
    
    if (!geminiApiKey) {
      throw new Error("GEMINI_API_KEY not configured");
    }
    
    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    console.log("Sending message to Gemini:", message);
    
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `Bạn là một trợ lý AI thân thiện và hữu ích. Hãy trả lời bằng tiếng Việt một cách tự nhiên và ngắn gọn. Người dùng nói: "${message}"`
                }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 200,
          },
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API response:", errorText);
      throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
      const reply = data.candidates[0].content.parts[0].text;
      console.log("Gemini response:", reply);
      res.json({ reply });
    } else {
      throw new Error("Invalid response from Gemini API");
    }
    
  } catch (error) {
    console.error("Gemini API error:", error);
    res.status(500).json({ 
      error: "Failed to get response from Gemini", 
      details: error.message,
      fallback: "Xin lỗi, tôi đang gặp sự cố kỹ thuật. Bạn có thể thử lại sau không?"
    });
  }
});

// Legacy OpenAI API route (for compatibility)
app.get("/token", async (req, res) => {
  try {
    console.log("API Key available:", !!geminiApiKey); // Debug log
    
    if (!geminiApiKey) {
      throw new Error("GEMINI_API_KEY not configured");
    }
    
    res.json({ 
      message: "Gemini API is configured and ready",
      apiKey: !!geminiApiKey 
    });
  } catch (error) {
    console.error("Token generation error:", error);
    res.status(500).json({ error: "Failed to generate token", details: error.message });
  }
});

// Use Vite middleware for non-API routes
app.use(vite.middlewares);

// Render the React client
app.use("*", async (req, res, next) => {
  const url = req.originalUrl;

  try {
    const template = await vite.transformIndexHtml(
      url,
      fs.readFileSync("./client/index.html", "utf-8"),
    );
    const { render } = await vite.ssrLoadModule("./entry-server.jsx");
    const appHtml = await render(url);
    const html = template.replace(`<!--ssr-outlet-->`, appHtml?.html);
    res.status(200).set({ "Content-Type": "text/html" }).end(html);
  } catch (e) {
    vite.ssrFixStacktrace(e);
    next(e);
  }
});

app.listen(port, () => {
  console.log(`Express server running on *:${port}`);
  console.log(`Gemini API ${geminiApiKey ? 'configured' : 'not configured'}`);
});
