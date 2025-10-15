# Quick Start Guide

## Get Running in 5 Minutes! ⚡

### Step 1: Environment Setup (2 min)

Create `.env.local` file:

\`\`\`env

# Required: Your PostgreSQL database

POSTGRES_URL=postgresql://postgres:mysecretpassword@localhost:5432/postgres

# Required: Get free key at https://ai.google.dev

GOOGLE_GENERATIVE_AI_API_KEY=your_key_here

# Required: Generate with: openssl rand -base64 32

AUTH_SECRET=your_secret_here

# Optional: For file uploads

BLOB_READ_WRITE_TOKEN=your_token_here
\`\`\`

### Step 2: Database Setup (1 min)

\`\`\`bash

# Install dependencies

pnpm install

# Run migrations and seed FAQs (one command!)

pnpm db:setup
\`\`\`

### Step 3: Start the App (1 min)

\`\`\`bash
pnpm dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000)

### Step 4: Test It Out (1 min)

1. **Create Account**: Click "Sign Up" and register
2. **Ask a FAQ**: "How do I reset my password?"
3. **Test Escalation**: "I'm very frustrated, this isn't working!"
4. **Check Context**: Ask a follow-up question

## Quick Test Queries

### FAQ Matching ✅

\`\`\`
"How do I reset my password?"
"What payment methods do you accept?"
"Can I cancel my subscription?"
"Is my data secure?"
\`\`\`

### Escalation Triggers ⚠️

\`\`\`
"I need to speak with a human"
"This is ridiculous, nothing works!"
"I've tried 5 times already"
"I need help with a billing dispute"
\`\`\`

### Context Testing 💬

\`\`\`
User: "Tell me about your pricing plans"
AI: [explains plans]
User: "Can I upgrade to the premium one?"
AI: [uses context about premium plan]
\`\`\`

## API Testing

### Get All FAQs

\`\`\`bash
curl http://localhost:3000/api/faqs \\
-H "Cookie: authjs.session-token=YOUR_TOKEN"
\`\`\`

### Search FAQs

\`\`\`bash
curl "http://localhost:3000/api/faqs?query=password" \\
-H "Cookie: authjs.session-token=YOUR_TOKEN"
\`\`\`

### Get Session Analytics

\`\`\`bash
curl "http://localhost:3000/api/session?chatId=YOUR_CHAT_ID" \\
-H "Cookie: authjs.session-token=YOUR_TOKEN"
\`\`\`

## Troubleshooting

### Database Connection Error?

- Ensure PostgreSQL is running
- Check POSTGRES_URL is correct
- For local DB, use: `postgresql://postgres:password@localhost:5432/dbname`

### FAQs Not Loading?

- Run: `pnpm db:seed`
- Check database has FAQ table: `pnpm drizzle-kit studio`

### AI Not Responding?

- Verify GOOGLE_GENERATIVE_AI_API_KEY is valid
- Check API key at [https://ai.google.dev](https://ai.google.dev)

### Authentication Issues?

- Ensure AUTH_SECRET is set
- Try generating new secret: `openssl rand -base64 32`

## What's Next?

📖 Read the full [README.md](./README.md) for detailed documentation

📝 Check [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for API details

🎬 Record your demo video showing:

- FAQ answering
- Context retention
- Escalation triggering
- Session management

## Project Structure

\`\`\`
ai/
actions.ts → AI functions (sentiment, escalation, FAQ matching)

app/(chat)/api/
chat/route.ts → Main chat endpoint
faqs/route.ts → FAQ CRUD
escalations/route.ts → Escalation management
session/route.ts → Session tracking

db/
schema.ts → Database tables
queries.ts → Database functions
faqs-seed.ts → FAQ seed data

components/custom/
overview.tsx → Welcome screen
chat.tsx → Chat interface
navbar.tsx → Navigation
\`\`\`

## Key Features

✅ **20 Pre-loaded FAQs** across 6 categories
✅ **Automatic Escalation** when AI can't help
✅ **Sentiment Analysis** on every message
✅ **Context Memory** throughout conversation
✅ **Session Tracking** with analytics
✅ **REST API** for all operations

## Need Help?

1. Check README.md for detailed docs
2. Review PROJECT_SUMMARY.md for implementation details
3. Open GitHub issue if you find bugs

---

**You're all set! 🚀**

The AI Customer Support Bot is ready to use.
