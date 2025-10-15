import { config } from "dotenv";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { faq } from "./schema";

config({
  path: ".env.local",
});

const seedFAQs = async () => {
  if (!process.env.POSTGRES_URL) {
    throw new Error("POSTGRES_URL is not defined");
  }

  const connection = postgres(process.env.POSTGRES_URL, { max: 1 });
  const db = drizzle(connection);

  console.log("⏳ Seeding FAQs...");

  const faqData = [
    // Account & Authentication
    {
      question: "How do I reset my password?",
      answer:
        "To reset your password, click on 'Forgot Password' on the login page. Enter your email address, and we'll send you a password reset link. Follow the instructions in the email to create a new password.",
      category: "account",
      keywords: ["password", "reset", "forgot", "login", "authentication"],
    },
    {
      question: "How do I update my profile information?",
      answer:
        "Log into your account and navigate to Settings > Profile. You can update your name, email, phone number, and other personal information. Don't forget to save your changes!",
      category: "account",
      keywords: [
        "profile",
        "update",
        "edit",
        "personal information",
        "settings",
      ],
    },
    {
      question: "How do I delete my account?",
      answer:
        "To delete your account, go to Settings > Account > Delete Account. Please note that this action is permanent and cannot be undone. All your data will be permanently removed.",
      category: "account",
      keywords: ["delete", "remove", "close", "account", "permanently"],
    },

    // Billing & Payments
    {
      question: "What payment methods do you accept?",
      answer:
        "We accept all major credit cards (Visa, MasterCard, American Express), debit cards, PayPal, and bank transfers. All transactions are secured with SSL encryption.",
      category: "billing",
      keywords: ["payment", "credit card", "debit", "paypal", "methods", "pay"],
    },
    {
      question: "How do I update my billing information?",
      answer:
        "Go to Settings > Billing > Payment Methods. You can add, remove, or update your payment methods here. Make sure to set a default payment method for automatic renewals.",
      category: "billing",
      keywords: ["billing", "payment", "update", "credit card", "invoice"],
    },
    {
      question: "Can I get a refund?",
      answer:
        "Yes, we offer a 30-day money-back guarantee. If you're not satisfied with our service, contact support within 30 days of your purchase for a full refund. Refunds are processed within 5-7 business days.",
      category: "billing",
      keywords: ["refund", "money back", "return", "cancel", "guarantee"],
    },
    {
      question: "How do I download my invoices?",
      answer:
        "Navigate to Settings > Billing > Invoices. You'll see a list of all your past invoices. Click on any invoice to view or download it as a PDF.",
      category: "billing",
      keywords: [
        "invoice",
        "receipt",
        "download",
        "billing",
        "payment history",
      ],
    },

    // Products & Services
    {
      question: "What features are included in the free plan?",
      answer:
        "Our free plan includes basic features: up to 5 projects, 1GB storage, community support, and access to essential tools. Upgrade to a paid plan for advanced features, unlimited projects, and priority support.",
      category: "products",
      keywords: ["free", "plan", "features", "basic", "trial"],
    },
    {
      question: "How do I upgrade my plan?",
      answer:
        "To upgrade, go to Settings > Subscription > Upgrade Plan. Choose the plan that fits your needs and complete the payment. Your new features will be available immediately.",
      category: "products",
      keywords: ["upgrade", "plan", "premium", "subscription", "pricing"],
    },
    {
      question: "Can I cancel my subscription anytime?",
      answer:
        "Yes, you can cancel your subscription at any time. Your access will continue until the end of your billing period. No refunds for partial months, but you won't be charged again.",
      category: "products",
      keywords: ["cancel", "subscription", "terminate", "stop", "billing"],
    },

    // Technical Support
    {
      question: "Why is the app running slowly?",
      answer:
        "Slow performance can be caused by: 1) Poor internet connection, 2) Too many browser tabs open, 3) Outdated browser version, 4) Large files being processed. Try clearing your cache, closing unnecessary tabs, or using a different browser.",
      category: "technical",
      keywords: ["slow", "performance", "lag", "speed", "loading"],
    },
    {
      question: "The app is not loading. What should I do?",
      answer:
        "First, check your internet connection. Try refreshing the page (Ctrl+R or Cmd+R). Clear your browser cache and cookies. If the issue persists, try a different browser or contact support.",
      category: "technical",
      keywords: ["not loading", "error", "crash", "broken", "down"],
    },
    {
      question: "How do I report a bug?",
      answer:
        "We appreciate bug reports! Go to Help > Report a Bug or email us at support@example.com with: 1) Description of the issue, 2) Steps to reproduce, 3) Screenshots if possible, 4) Your browser and OS version.",
      category: "technical",
      keywords: ["bug", "report", "issue", "problem", "error"],
    },

    // Data & Privacy
    {
      question: "Is my data secure?",
      answer:
        "Yes! We use industry-standard encryption (SSL/TLS) for all data transmission. Your data is stored in secure servers with regular backups. We never sell your personal information to third parties.",
      category: "privacy",
      keywords: ["security", "data", "safe", "privacy", "encryption", "secure"],
    },
    {
      question: "Can I export my data?",
      answer:
        "Yes, you can export your data at any time. Go to Settings > Data > Export Data. Choose the format (CSV, JSON, or PDF) and click Export. You'll receive a download link via email within 24 hours.",
      category: "privacy",
      keywords: ["export", "data", "download", "backup", "transfer"],
    },
    {
      question: "How do you use my personal information?",
      answer:
        "We use your information solely to provide and improve our services. We collect: email, name, usage data. We do not sell data to third parties. Read our full Privacy Policy for details.",
      category: "privacy",
      keywords: ["privacy", "personal information", "data usage", "policy"],
    },

    // Getting Started
    {
      question: "How do I get started?",
      answer:
        "Welcome! Here's how to get started: 1) Create an account or log in, 2) Complete your profile, 3) Explore the dashboard, 4) Check out our tutorial videos, 5) Start with a simple project. Need help? Our support team is here 24/7!",
      category: "getting-started",
      keywords: ["start", "begin", "new", "tutorial", "onboarding", "setup"],
    },
    {
      question: "Do you offer training or tutorials?",
      answer:
        "Yes! We offer: 1) Video tutorials in the Help Center, 2) Step-by-step guides, 3) Live webinars (check our schedule), 4) One-on-one onboarding sessions for premium users. Visit our Learning Center to get started.",
      category: "getting-started",
      keywords: ["tutorial", "training", "learn", "guide", "help", "course"],
    },

    // Contact & Support
    {
      question: "How can I contact support?",
      answer:
        "You can reach us via: 1) Live chat (bottom right corner), 2) Email: support@example.com, 3) Phone: 1-800-SUPPORT (9am-6pm EST), 4) Submit a ticket through your dashboard. We aim to respond within 24 hours.",
      category: "support",
      keywords: ["contact", "support", "help", "reach", "email", "phone"],
    },
    {
      question: "What are your support hours?",
      answer:
        "Live chat and email support: 24/7. Phone support: Monday-Friday, 9am-6pm EST. For urgent issues outside business hours, use live chat for immediate assistance.",
      category: "support",
      keywords: ["hours", "support", "time", "available", "schedule"],
    },
  ];

  try {
    const start = Date.now();

    for (const item of faqData) {
      await db.insert(faq).values({
        question: item.question,
        answer: item.answer,
        category: item.category,
        keywords: JSON.stringify(item.keywords),
        usageCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    const end = Date.now();
    console.log(`✅ Seeded ${faqData.length} FAQs in ${end - start}ms`);
    process.exit(0);
  } catch (error) {
    console.error("❌ Failed to seed FAQs");
    console.error(error);
    process.exit(1);
  }
};

seedFAQs();
