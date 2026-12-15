# aivet
AI Vet Platform: Node.js + Express + MongoDB app with an admin panel to refresh, suggest and select LLM models from NVIDIA Build, OpenRouter and OpenAI, with automatic fallback.

# AI Vet Platform

A Node.js, Express and MongoDB app with JWT authentication and an admin panel for AI model management.

## Features
- Sign up and login with roles (owner, vet, admin)
- Model refresh from NVIDIA Build, OpenRouter and OpenAI
- Suggested models for each AI feature
- Model selection per feature, with a main and a fallback model
- Verify button to test that a model really responds
- Chatbot test box on the admin page

## Setup
1. npm install
2. Create a .env file with MONGODB_URI, JWT_SECRET, NVIDIA_API_KEY, OPENROUTER_API_KEY, OPENAI_API_KEY
3. npm run dev
4. Open http://localhost:5000/admin.html
