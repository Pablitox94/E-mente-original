const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const admin = require("firebase-admin");

admin.initializeApp();

const DEEPSEEK_API_KEY = defineSecret("DEEPSEEK_API_KEY");

exports.profeMarceChat = onRequest(
  {
    secrets: [DEEPSEEK_API_KEY],
    region: "us-central1", 
    cors: true, 
  },
  async (req, res) => {
    try {
      const { messages } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({ error: 'El historial de mensajes es inválido' });
      }

      const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${DEEPSEEK_API_KEY.value()}`,
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: messages,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${await response.text()}`);
      }

      const data = await response.json();
      res.json({ reply: data.choices[0].message.content });

    } catch (error) {
      console.error("Error en la función:", error);
      res.status(500).json({
        error: "Ocurrió un error al procesar tu mensaje",
        details: error.message
      });
    }
  }
);

