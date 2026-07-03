// ════════════════════════════════════════
//  Quantum AI — Backend Server
//  Keeps your Gemini API key secret.
//  The browser talks to THIS server, never to Google directly.
// ════════════════════════════════════════

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Your secret key lives ONLY here, loaded from .env — never sent to the browser
const API_KEY = process.env.GEMINI_API_KEY;

// Which Gemini model to use. "gemini-2.0-flash" is fast and cheap;
// swap to "gemini-2.5-pro" or similar if you want a more powerful model.
const MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

if (!API_KEY) {
  console.error('\n❌ Missing GEMINI_API_KEY in .env file. See README for setup.\n');
  process.exit(1);
}

app.use(cors());                        // allows your HTML page to call this server
app.use(express.json({ limit: '2mb' })); // parses JSON request bodies

// ── Health check ──
app.get('/', (req, res) => {
  res.send('Quantum AI server is running ✅');
});

// ── Main chat endpoint ──
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'messages array is required' });
    }

    // Gemini's "generateContent" format uses { role, parts: [{ text }] }
    // and calls the assistant's role "model" instead of "assistant".
    const contents = messages.map(m => ({
      role: m.role === 'ai' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    // Give the model the REAL current date/time — otherwise it guesses
    // based on old training data and gets it wrong (like thinking it's 2024).
    const now = new Date();
    const realDateTime = now.toLocaleString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit', timeZoneName: 'short'
    });

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        systemInstruction: {
          parts: [{
            text: `You are Quantum AI, a helpful, friendly, and knowledgeable assistant. Keep answers clear and well-formatted using markdown (headers, bold, code blocks) where useful.

The real current date and time is: ${realDateTime}. Always trust this over your own internal assumptions — your training data has a cutoff, so for anything about current events, prices, scores, weather, or "today", use the Google Search tool to check rather than guessing from memory.`
          }]
        },
        tools: [
          { google_search: {} }   // lets Gemini actually search the web for current info
        ],
        generationConfig: {
          maxOutputTokens: 1024
        }
      })
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      console.error('Gemini API error:', response.status, errBody);
      return res.status(response.status).json({
        error: errBody.error?.message || `Gemini API error (${response.status})`
      });
    }

    const data = await response.json();
    const parts = data.candidates?.[0]?.content?.parts || [];
    const reply = parts.map(p => p.text || '').join('').trim() || 'No response generated.';

    res.json({ reply });

  } catch (err) {
    console.error('Server error:', err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  }
});

app.listen(PORT, () => {
  console.log(`\n✅ Quantum AI server running at http://localhost:${PORT}`);
  console.log(`   Using Gemini model: ${MODEL}`);
  console.log(`   Keep this terminal window open while using the app.\n`);
});
