# AI Customer Support Bot

An intelligent customer support chatbot powered by Google Gemini AI, built with Next.js and the Vercel AI SDK. This system provides automated customer support with FAQ matching, sentiment analysis, contextual memory, and intelligent escalation to human agents.

## 🎯 Project Overview

This AI Customer Support Bot simulates real-world customer support interactions by:

- Answering common questions using a comprehensive FAQ database
- Maintaining conversation context throughout the session
- Analyzing customer sentiment to detect frustration or urgency
- Automatically escalating complex issues to human support agents
- Tracking and managing support sessions with detailed analytics

## ✨ Features

### Core Functionality

- **AI-Powered Responses**: Uses Google Gemini 2.5 Flash for natural, helpful responses
- **FAQ Database**: 20+ pre-loaded FAQs across multiple categories (account, billing, technical, privacy)
- **Intelligent FAQ Matching**: AI analyzes queries and finds the most relevant FAQ answers
- **Contextual Memory**: Maintains conversation history for coherent multi-turn interactions
- **Sentiment Analysis**: Detects customer frustration, urgency, and emotional tone
- **Automatic Escalation**: Triggers human handoff based on:
  - High frustration levels
  - Complex queries beyond FAQ scope
  - Customer requests for human agent
  - Failed resolution attempts (3+ tries)
  - Sensitive account/billing issues

### Session Management

- **Real-time Session Tracking**: Monitors conversation status (active, escalated, resolved)
- **Conversation Summarization**: AI-generated summaries of support interactions
- **Escalation Management**: Priority-based queue system for human agents
- **Analytics**: Track sentiment trends, resolution rates, escalation reasons

### API Endpoints

- `POST /api/chat` - Main chat interface with streaming responses
- `GET /api/faqs` - Retrieve FAQs (all, by category, or search)
- `POST /api/faqs` - Create new FAQ entries
- `GET /api/escalations` - View escalated cases
- `POST /api/escalations` - Create escalation
- `PATCH /api/escalations` - Update escalation status
- `GET /api/session` - Get session details and analytics
- `PATCH /api/session` - Update session status and generate summaries

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, TailwindCSS, Framer Motion
- **Backend**: Next.js API Routes, Server Actions
- **AI/LLM**: Google Gemini 2.5 Flash via Vercel AI SDK
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: NextAuth.js v5
- **File Storage**: Vercel Blob (for attachments)

## 📦 Installation & Setup

### Prerequisites

- Node.js 18+ and pnpm
- PostgreSQL database (local or cloud-hosted)

### 1. Clone the Repository

\`\`\`bash
git clone https://github.com/your-username/ai-customer-support-bot.git
cd ai-customer-support-bot
\`\`\`

### 2. Install Dependencies

\`\`\`bash
pnpm install
\`\`\`

### 3. Environment Variables

Create a \`.env.local\` file in the root directory:

\`\`\`env

# Database (Required)

POSTGRES_URL=postgresql://user:password@host:port/database

# Google AI (Required)

GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key_here

# Authentication (Required)

AUTH_SECRET=your_generated_secret_here

# File Storage (Optional - for attachments)

BLOB_READ_WRITE_TOKEN=your_vercel_blob_token_here
\`\`\`

**Get Your API Keys:**

- **Google Gemini API**: [https://ai.google.dev/](https://ai.google.dev/)
- **PostgreSQL**: [Vercel Postgres](https://vercel.com/storage/postgres), [Neon](https://neon.tech/), [Supabase](https://supabase.com/), or local PostgreSQL
- **Auth Secret**: Generate with \`openssl rand -base64 32\`
- **Blob Storage**: [Vercel Blob](https://vercel.com/storage/blob) (optional)

### 4. Database Setup

Run migrations to create tables:

\`\`\`bash
pnpm exec tsx db/migrate.ts
\`\`\`

Seed the FAQ database:

\`\`\`bash
pnpm exec tsx db/faqs-seed.ts
\`\`\`

### 5. Run the Development Server

\`\`\`bash
pnpm dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📊 Database Schema

### Tables

#### User

- `id` (UUID): Primary key
- `email` (varchar): User email
- `password` (varchar): Hashed password

#### Chat

- `id` (UUID): Primary key
- `createdAt` (timestamp): Chat creation time
- `messages` (JSON): Conversation messages
- `userId` (UUID): Foreign key to User
- `sessionStatus` (varchar): active | escalated | resolved
- `escalationReason` (text): Why escalated
- `summary` (text): AI-generated summary
- `sentiment` (varchar): positive | neutral | negative | very-negative

#### FAQ

- `id` (UUID): Primary key
- `question` (text): FAQ question
- `answer` (text): FAQ answer
- `category` (varchar): Category (account, billing, technical, etc.)
- `keywords` (JSON): Array of keywords for matching
- `usageCount` (integer): How many times used
- `createdAt`, `updatedAt` (timestamp)

#### Escalation

- `id` (UUID): Primary key
- `chatId` (UUID): Foreign key to Chat
- `reason` (text): Escalation reason
- `status` (varchar): pending | in-progress | resolved
- `priority` (varchar): low | medium | high | urgent
- `assignedTo` (varchar): Agent assigned
- `createdAt`, `resolvedAt` (timestamp)
- `notes` (text): Agent notes

## 🤖 AI Integration & Prompts

### Main System Prompt

The customer support bot uses this system prompt:

\`\`\`
You are a helpful AI customer support assistant. Your goal is to help customers with their questions and issues professionally and efficiently.

IMPORTANT GUIDELINES:

- Be friendly, empathetic, and professional
- Keep responses concise and clear (2-3 sentences max unless detailed explanation needed)
- Use the FAQ knowledge base when relevant
- If a customer is frustrated, acknowledge their feelings
- If you cannot help, be honest and offer to escalate to a human agent
- Never make up information or policies
  \`\`\`

### Key AI Functions

1. **Sentiment Analysis** (\`analyzeSentiment\`)

   - Analyzes emotional tone, frustration level, urgency
   - Returns: sentiment, frustrationLevel (0-10), urgency, shouldEscalate

2. **Escalation Detection** (\`shouldEscalateQuery\`)

   - Evaluates if human intervention needed
   - Considers: conversation history, attempt count, query complexity
   - Returns: shouldEscalate, reason, priority, category

3. **FAQ Matching** (\`findRelevantFAQ\`)

   - Searches FAQ database
   - Uses AI to select most relevant match
   - Adapts FAQ answer to specific query
   - Returns: faq, confidence score, adapted answer

4. **Conversation Summarization** (\`generateConversationSummary\`)
   - Creates 2-3 sentence summary
   - Includes: main issue, resolution status, important details

## 🔌 REST API Documentation

### Chat API

**POST /api/chat**

- Stream AI responses in real-time
- Automatically tracks session, sentiment, escalations
- Body: \`{ id: string, messages: Message[] }\`

### FAQ API

**GET /api/faqs**

- Query params: \`category\`, \`query\`
- Returns all FAQs or filtered results

**POST /api/faqs**

- Create new FAQ
- Body: \`{ question, answer, category, keywords? }\`

### Escalation API

**GET /api/escalations**

- Query params: \`chatId\` (optional)
- Returns escalations (all or by chat)

**POST /api/escalations**

- Create escalation
- Body: \`{ chatId, reason, priority? }\`

**PATCH /api/escalations**

- Update escalation
- Body: \`{ id, status?, assignedTo?, notes?, resolvedAt? }\`

### Session API

**GET /api/session**

- Query params: \`chatId\` (optional)
- Returns session details with analytics

**PATCH /api/session**

- Update session status
- Body: \`{ chatId, sessionStatus?, sentiment?, generateSummary? }\`

## 📈 Evaluation Criteria & Results

### Conversational Accuracy ✅

- FAQ matching with 60%+ confidence threshold
- Context-aware responses using conversation history
- Sentiment-adjusted tone and empathy

### Session Management ✅

- Real-time session status tracking
- Automatic conversation summarization
- Detailed escalation records with priority levels

### LLM Integration Depth ✅

- Multiple AI function calls:
  - Sentiment analysis on every message
  - Escalation detection logic
  - FAQ semantic search and matching
  - Conversation summarization
- Structured output with Zod schemas
- Streaming responses for better UX

### Code Structure ✅

- Modular architecture (AI, DB, API layers)
- TypeScript with full type safety
- Server actions for auth
- RESTful API design
- Error handling and logging

## 🎥 Demo Video

[Link to demo video showing the bot in action]

Features demonstrated:

1. Answering FAQs automatically
2. Maintaining conversation context
3. Detecting frustration and escalating
4. Human handoff simulation
5. Session analytics and summaries

## 📁 Project Structure

\`\`\`
├── app/
│ ├── (auth)/ # Authentication pages & logic
│ ├── (chat)/ # Chat interface & API routes
│ │ ├── api/
│ │ │ ├── chat/ # Main chat endpoint
│ │ │ ├── faqs/ # FAQ CRUD operations
│ │ │ ├── escalations/ # Escalation management
│ │ │ └── session/ # Session tracking
│ └── layout.tsx
├── ai/
│ ├── index.ts # AI model configuration
│ ├── actions.ts # AI functions (sentiment, escalation, FAQ)
│ └── custom-middleware.ts
├── components/
│ ├── custom/ # Custom UI components
│ └── ui/ # shadcn/ui components
├── db/
│ ├── schema.ts # Database schema
│ ├── queries.ts # Database queries
│ ├── migrate.ts # Migration runner
│ └── faqs-seed.ts # FAQ seed data
└── lib/
└── utils.ts # Utility functions
\`\`\`

## 🚀 Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

The build will automatically run migrations via the build script.

### Local Production Build

\`\`\`bash
pnpm build
pnpm start
\`\`\`

## 🧪 Testing

### Test Scenarios

1. **Happy Path**: Ask common question → Get FAQ answer
2. **Escalation**: Express frustration → Automatic escalation
3. **Complex Query**: Ask something not in FAQs → Escalation offered
4. **Multi-turn**: Ask follow-up questions → Context maintained
5. **Sentiment**: Use negative language → System detects and responds empathetically

### Manual Testing

1. Create account and login
2. Start new chat
3. Try queries from different categories
4. Test escalation triggers
5. Check session API for analytics

## 📝 LLM Prompts Used

### 1. Sentiment Analysis

\`\`\`
Analyze the sentiment of this customer message: "{message}".
Consider frustration level, urgency, and emotional tone.
\`\`\`

### 2. Escalation Decision

\`\`\`
Analyze this customer support conversation and determine if it should be escalated to a human agent.

Escalate if:

- Customer is requesting to speak with a human
- The issue is too complex or requires manual intervention
- Customer is very frustrated or angry
- The bot has failed to resolve the issue after 3 attempts
- The query involves sensitive account issues
  \`\`\`

### 3. FAQ Matching

\`\`\`
Given the user query: "{query}"
And these potential FAQ matches: [list]

Select the most relevant FAQ that best answers the user's query.
If none are relevant, return isRelevant as false.
\`\`\`

### 4. Conversation Summary

\`\`\`
Summarize this customer support conversation in 2-3 sentences. Include:

- Main issue/question
- Resolution status
- Any important details
  \`\`\`

## 🤝 Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 👨‍💻 Author

Built as part of an AI/LLM development assessment project.

## 🆘 Support

For issues or questions:

- Open a GitHub issue
- Check the FAQ database
- Review the documentation above

---

**Note**: This is a demonstration project for educational purposes. For production use, implement additional security measures, rate limiting, and comprehensive error handling.
