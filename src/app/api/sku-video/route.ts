import { NextRequest, NextResponse } from "next/server";

const UPSTREAM_URL =
  "https://uat-api.spyne.xyz/video-service/internal/v1/virtual-studio/get-sku-video";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const skuId = searchParams.get("skuId");
    const dealerVinId = searchParams.get("dealerVinId");

    if (!skuId || !dealerVinId) {
      return NextResponse.json(
        { error: "skuId and dealerVinId are required" },
        { status: 400 },
      );
    }

    const url = `${UPSTREAM_URL}?skuId=${encodeURIComponent(skuId)}`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        dealerVinId,
      },
    });

    const data = await response.json().catch(() => response.text());

    return NextResponse.json(
      { status: response.status, data },
      { status: response.ok ? 200 : response.status },
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
