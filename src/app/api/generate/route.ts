import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { inputs } = await req.json();

    const prompt = `You are an expert competitive intelligence analyst. Generate a comprehensive Competitive Intelligence Report for:

Company: ${inputs.company_name || "Not specified"}
Industry: ${inputs.industry || "Not specified"}
Competitors: ${inputs.competitors || "Not specified"}
Product Offerings: ${inputs.product_offerings || "Not specified"}
Pricing Strategy: ${inputs.pricing_strategy || "Not specified"}
Market Position: ${inputs.market_position || "Not specified"}

Please generate a detailed intelligence report with:
1. Executive Summary
2. Competitor Overview — profiles of each competitor (strengths, weaknesses, market share)
3. Competitive Positioning Map — where each player sits in the market
4. Strategic Insights — key differentiators, vulnerabilities, opportunities
5. SWOT Comparison (your company vs competitors)
6. Recommended Competitive Actions — specific, actionable next steps

Be specific and analytical. Format professionally with clear headings.`;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: "API key not configured" }, { status: 500 });

    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "deepseek-chat", messages: [{ role: "user", content: prompt }], temperature: 0.7, max_tokens: 2500 }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `API error: ${response.status} - ${err}` }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json({ result: data.choices?.[0]?.message?.content || "No output generated." });
  } catch (err: unknown) {
    console.error("Competitive intelligence error:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Internal server error" }, { status: 500 });
  }
}
