import { NextRequest, NextResponse } from "next/server";

const UPSTREAM_URL =
  "https://uat-videobrew.spyne.xyz:3000/handle-creative-request";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const upstreamForm = new FormData();

    const file = formData.get("aep_folder_zip") as File | null;
    if (!file) {
      return NextResponse.json(
        { error: "aep_folder_zip is required" },
        { status: 400 },
      );
    }
    upstreamForm.append("aep_folder_zip", file, file.name);

    const dealerVinId = formData.get("dealerVinId");
    const externalSkuId = formData.get("externalSkuId");

    if (!dealerVinId || !externalSkuId) {
      return NextResponse.json(
        { error: "dealerVinId and externalSkuId are required" },
        { status: 400 },
      );
    }

    upstreamForm.append("dealerVinId", dealerVinId as string);
    upstreamForm.append("externalSkuId", externalSkuId as string);

    const response = await fetch(UPSTREAM_URL, {
      method: "POST",
      body: upstreamForm,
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
