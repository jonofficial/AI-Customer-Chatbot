import { NextRequest } from "next/server";
import { auth } from "@/app/(auth)/auth";

import {
  getAllFAQs,
  getFAQByCategory,
  searchFAQs,
  createFAQ,
} from "@/db/queries";

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const query = searchParams.get("query");

  try {
    let faqs;

    if (query) {
      faqs = await searchFAQs(query);
    } else if (category) {
      faqs = await getFAQByCategory(category);
    } else {
      faqs = await getAllFAQs();
    }

    return Response.json({ faqs, count: faqs.length });
  } catch (error) {
    console.error("Error fetching FAQs:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const body = await request.json();
    const { question, answer, category, keywords } = body;

    if (!question || !answer || !category) {
      return new Response("Missing required fields", { status: 400 });
    }

    await createFAQ({
      question,
      answer,
      category,
      keywords,
    });

    return Response.json({
      success: true,
      message: "FAQ created successfully",
    });
  } catch (error) {
    console.error("Error creating FAQ:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
