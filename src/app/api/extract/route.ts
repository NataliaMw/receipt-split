import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { image, mediaType } = await request.json();

    if (!image) {
      return NextResponse.json(
        { error: "No image provided" },
        { status: 400 }
      );
    }

    const response = await anthropic.messages.create({
      model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-5",
      max_tokens: 2048,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType || "image/jpeg",
                data: image,
              },
            },
            {
              type: "text",
              text: `Extract all line items from this receipt. Return ONLY valid JSON with this exact structure, no other text:
{
  "items": [{"name": "Item name", "price": 9.99}],
  "subtotal": 29.97,
  "tax": 2.40,
  "tip": null,
  "total": 32.37
}
Rules:
- Each item should have a "name" (string) and "price" (number)
- Use null for subtotal, tax, tip, or total if not visible
- Prices should be numbers, not strings
- Include every individual line item on the receipt`,
            },
          ],
        },
      ],
    });

    const textBlock = response.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      return NextResponse.json(
        { error: "No text response from Claude" },
        { status: 500 }
      );
    }

    const jsonMatch = textBlock.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Could not parse receipt data" },
        { status: 500 }
      );
    }

    const data = JSON.parse(jsonMatch[0]);
    const validItems =
      Array.isArray(data.items) &&
      data.items.every(
        (item: { name?: unknown; price?: unknown }) =>
          typeof item?.name === "string" && typeof item?.price === "number"
      );
    if (!validItems) {
      return NextResponse.json(
        { error: "Could not read line items from that receipt" },
        { status: 500 }
      );
    }
    return NextResponse.json({
      items: data.items,
      subtotal: data.subtotal ?? null,
      tax: data.tax ?? null,
      tip: data.tip ?? null,
      total: data.total ?? null,
    });
  } catch (error) {
    console.error("Extract error:", error);
    return NextResponse.json(
      { error: "Failed to extract receipt data" },
      { status: 500 }
    );
  }
}
