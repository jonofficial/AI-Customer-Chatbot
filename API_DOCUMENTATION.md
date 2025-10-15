# API Documentation

## Base URL

\`\`\`
http://localhost:3000 (development)
https://your-domain.com (production)
\`\`\`

All endpoints require authentication unless otherwise noted. Include session cookie or bearer token.

---

## Chat API

### Stream Chat Response

**Endpoint:** \`POST /api/chat\`

**Description:** Send a message and receive streaming AI response. Automatically handles sentiment analysis, FAQ matching, and escalation detection.

**Request Body:**
\`\`\`json
{
"id": "uuid-v4-string",
"messages": [
{
"id": "msg-1",
"role": "user",
"content": "How do I reset my password?"
},
{
"id": "msg-2",
"role": "assistant",
"content": "I can help you reset your password..."
}
]
}
\`\`\`

**Response:** Streaming text (Server-Sent Events)

**Features:**

- Real-time sentiment analysis
- Automatic FAQ matching
- Escalation detection
- Conversation summarization (every 5 messages)

---

## FAQ API

### Get All FAQs

**Endpoint:** \`GET /api/faqs\`

**Query Parameters:**

- \`category\` (optional): Filter by category
- \`query\` (optional): Search FAQs

**Examples:**
\`\`\`bash
GET /api/faqs
GET /api/faqs?category=billing
GET /api/faqs?query=password
\`\`\`

**Response:**
\`\`\`json
{
"faqs": [
{
"id": "uuid",
"question": "How do I reset my password?",
"answer": "To reset your password...",
"category": "account",
"keywords": ["password", "reset", "forgot"],
"usageCount": 42,
"createdAt": "2024-01-01T00:00:00Z",
"updatedAt": "2024-01-01T00:00:00Z"
}
],
"count": 1
}
\`\`\`

### Create FAQ

**Endpoint:** \`POST /api/faqs\`

**Request Body:**
\`\`\`json
{
"question": "What are your business hours?",
"answer": "We're available 24/7 via chat, and phone support is available Monday-Friday, 9am-6pm EST.",
"category": "support",
"keywords": ["hours", "time", "available", "schedule"]
}
\`\`\`

**Response:**
\`\`\`json
{
"success": true,
"message": "FAQ created successfully"
}
\`\`\`

---

## Escalation API

### Get Escalations

**Endpoint:** \`GET /api/escalations\`

**Query Parameters:**

- \`chatId\` (optional): Filter by chat session

**Examples:**
\`\`\`bash
GET /api/escalations
GET /api/escalations?chatId=abc-123
\`\`\`

**Response:**
\`\`\`json
{
"escalations": [
{
"id": "uuid",
"chatId": "abc-123",
"reason": "Customer frustrated after 3 failed attempts",
"status": "pending",
"priority": "high",
"assignedTo": null,
"createdAt": "2024-01-01T10:00:00Z",
"resolvedAt": null,
"notes": null
}
],
"count": 1
}
\`\`\`

### Create Escalation

**Endpoint:** \`POST /api/escalations\`

**Request Body:**
\`\`\`json
{
"chatId": "abc-123",
"reason": "Complex billing issue requiring manual review",
"priority": "high"
}
\`\`\`

**Priority Levels:** \`low\`, \`medium\`, \`high\`, \`urgent\`

**Response:**
\`\`\`json
{
"success": true,
"message": "Escalation created successfully"
}
\`\`\`

### Update Escalation

**Endpoint:** \`PATCH /api/escalations\`

**Request Body:**
\`\`\`json
{
"id": "escalation-uuid",
"status": "in-progress",
"assignedTo": "agent@example.com",
"notes": "Contacted customer, issue resolved",
"resolvedAt": "2024-01-01T11:00:00Z"
}
\`\`\`

**Status Values:** \`pending\`, \`in-progress\`, \`resolved\`

**Response:**
\`\`\`json
{
"success": true,
"message": "Escalation updated successfully"
}
\`\`\`

---

## Session API

### Get Session Details

**Endpoint:** \`GET /api/session\`

**Query Parameters:**

- \`chatId\` (optional): Specific session or all user sessions

**Examples:**
\`\`\`bash
GET /api/session
GET /api/session?chatId=abc-123
\`\`\`

**Response (Single Session):**
\`\`\`json
{
"chatId": "abc-123",
"sessionStatus": "escalated",
"escalationReason": "Billing dispute requiring manual review",
"summary": "Customer inquired about unexpected charge. Issue escalated to billing team.",
"sentiment": "negative",
"createdAt": "2024-01-01T10:00:00Z",
"messageCount": 8
}
\`\`\`

**Response (All Sessions):**
\`\`\`json
{
"sessions": [
{
"chatId": "abc-123",
"sessionStatus": "resolved",
"summary": "Password reset completed successfully",
"sentiment": "positive",
"createdAt": "2024-01-01T09:00:00Z",
"messageCount": 4
}
],
"count": 1
}
\`\`\`

### Update Session

**Endpoint:** \`PATCH /api/session\`

**Request Body:**
\`\`\`json
{
"chatId": "abc-123",
"sessionStatus": "resolved",
"sentiment": "positive",
"generateSummary": true
}
\`\`\`

**Session Status:** \`active\`, \`escalated\`, \`resolved\`
**Sentiment:** \`positive\`, \`neutral\`, \`negative\`, \`very-negative\`

**Response:**
\`\`\`json
{
"success": true,
"message": "Session updated successfully",
"summary": "Customer issue resolved. Password reset link sent."
}
\`\`\`

---

## Error Responses

All endpoints return standard HTTP status codes:

### 400 Bad Request

\`\`\`json
{
"error": "Missing required fields"
}
\`\`\`

### 401 Unauthorized

\`\`\`json
{
"error": "Unauthorized"
}
\`\`\`

### 404 Not Found

\`\`\`json
{
"error": "Chat not found"
}
\`\`\`

### 500 Internal Server Error

\`\`\`json
{
"error": "Internal Server Error"
}
\`\`\`

---

## Authentication

All API requests require authentication. The application uses NextAuth.js with session-based authentication.

### Login

Navigate to \`/login\` and authenticate with email/password.

### Session Cookie

After login, a session cookie is automatically included in all requests.

---

## Rate Limiting

Currently no rate limiting implemented. For production use, implement rate limiting based on:

- IP address
- User ID
- Endpoint-specific limits

Suggested limits:

- Chat: 60 requests/minute
- FAQ: 100 requests/minute
- Escalation/Session: 30 requests/minute

---

## Example Usage

### cURL Examples

**Search FAQs:**
\`\`\`bash
curl -X GET "http://localhost:3000/api/faqs?query=password" \\
-H "Cookie: authjs.session-token=your-session-token"
\`\`\`

**Create Escalation:**
\`\`\`bash
curl -X POST "http://localhost:3000/api/escalations" \\
-H "Content-Type: application/json" \\
-H "Cookie: authjs.session-token=your-session-token" \\
-d '{
"chatId": "abc-123",
"reason": "Complex issue requiring human review",
"priority": "high"
}'
\`\`\`

**Get Session Analytics:**
\`\`\`bash
curl -X GET "http://localhost:3000/api/session?chatId=abc-123" \\
-H "Cookie: authjs.session-token=your-session-token"
\`\`\`

### JavaScript/Fetch Examples

**Send Chat Message:**
\`\`\`javascript
const response = await fetch('/api/chat', {
method: 'POST',
headers: {
'Content-Type': 'application/json',
},
body: JSON.stringify({
id: chatId,
messages: messages,
}),
});

const reader = response.body.getReader();
// Process streaming response
\`\`\`

**Update Escalation:**
\`\`\`javascript
const response = await fetch('/api/escalations', {
method: 'PATCH',
headers: {
'Content-Type': 'application/json',
},
body: JSON.stringify({
id: escalationId,
status: 'resolved',
notes: 'Issue fixed',
}),
});

const data = await response.json();
\`\`\`

---

## Testing

Use the included Postman collection or create your own test suite using the examples above.

For automated testing, consider:

- Jest for unit tests
- Playwright for E2E tests
- k6 or Artillery for load testing

---

## Support

For API issues or questions, please refer to the main README.md or open a GitHub issue.
