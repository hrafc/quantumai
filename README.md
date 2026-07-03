# Quantum AI

A sleek, dark-themed AI chat app with persistent conversation history, powered
by Google's Gemini API with real-time Google Search grounding.

## Features

- Clean, modern chat interface with message history sidebar
- Persistent chats saved locally in the browser
- Real AI responses via Gemini, with live Google Search grounding for
  up-to-date answers
- Customisable settings — timestamps, sound effects, font size, and more
- Graceful fallback to canned responses if the backend is offline

## Files

- `quantum-ai (1).html` — the chat app itself (open this in a browser)
- `server.js` — backend that talks to Gemini (keeps your API key secret)
- `package.json` — dependencies needed for the server

## Running it locally

1. Clone this repo
2. Run `npm install`
3. Create a file called `.env` in the same folder with this line:

   `GEMINI_API_KEY=your-real-key-here`

4. Get a free key at [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
5. Run `npm start`
6. Open the HTML file in your browser
