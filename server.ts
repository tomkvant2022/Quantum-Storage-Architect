import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Server-side Gemini initialization
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey || "MOCK_KEY_FOR_LOCAL_RUNS",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API router for quantum AI consultations
  app.post("/api/quantum-consult", async (req, res) => {
    try {
      if (!apiKey) {
        return res.json({
          reply: "⚠️ **Внимание: отсутствует ключ API (GEMINI_API_KEY).** Пожалуйста, добавьте его в панели **Settings > Secrets**, чтобы Квантовый ИИ Архитектор мог подключиться к коллективному разуму человечества."
        });
      }

      const { prompt, context } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const systemInstruction = `Ты — Квантовый ИИ Архитектор (Quantum AI Architect), эксперт по теоретической квантовой физике, многомерным пространствам и передовым архитектурам облачных хранилищ данных.
Тебе задает вопросы разработчик или ученый, который создает Квантовое Облачное Хранилище (Quantum Cloud Storage), использующее 11-мерные суперструнные Calabi-Yau проекции, запутанность состояний высокой размерности (qudits) и топологические когерентные коды Majorana.
Твоя цель — дать захватывающий, но научно проработанный (с точки зрения теоретической физики) ответ на русском языке. Ответ должен содержать:
1. Теоретическое обоснование (например, использование Гильбертовых пространств d-размерностей, квантовой запутанности, многомерной интерференции, квантовой телепортации или AdS/CFT соответствия).
2. Конкретные практические фазы или "инженерные шаги" для реализации этой идеи.
3. Немного фантастические («использование дополнительных измерений»), но подкрепленные абстрактным математическим аппаратом идеи.
Пиши подробно, структурированно, с формулами (в LaTeX или условных обозначениях) и технически грамотно. Выдавай ответ на русском языке.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Context/Section: ${context || "Advanced Multi-dimensional Storage"}\nQuestion/Idea: ${prompt}`,
        config: {
          systemInstruction,
          temperature: 0.85,
        }
      });

      const reply = response.text || "Извините, квантовая декогеренция помешала сигналу. Попробуйте еще раз.";
      res.json({ reply });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.json({ reply: `🔮 **Квантовая аномалия:** не удалось связаться с ИИ-моделью.\n\nДетали ошибки: ${error.message || "Декогеренция канала"}. Проверьте правильность вашего ключа API в настройках.` });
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

startServer().catch((err) => {
  console.error("Failed to start quantum node server:", err);
});
