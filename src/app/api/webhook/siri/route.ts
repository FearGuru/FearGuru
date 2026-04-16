import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendGateCommand } from "@/lib/mqtt";
import { createHash } from "crypto";

// Siri Shortcut / Google Assistant webhook
// Brukeren kaller: POST /api/webhook/siri med Authorization: Bearer <api-token>

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Mangler API-token" }, { status: 401 });
  }

  const token = authHeader.slice(7);
  const tokenHash = createHash("sha256").update(token).digest("hex");

  // Find token and user
  const apiToken = await prisma.apiToken.findUnique({
    where: { tokenHash },
    include: {
      user: {
        include: {
          access: {
            include: {
              space: {
                include: {
                  gate: { include: { device: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!apiToken) {
    return NextResponse.json({ error: "Ugyldig token" }, { status: 401 });
  }

  if (apiToken.expiresAt && apiToken.expiresAt < new Date()) {
    return NextResponse.json({ error: "Token utløpt" }, { status: 401 });
  }

  // Find user's gates (via parking space access)
  const validAccess = apiToken.user.access.filter((a) => {
    if (a.validFrom > new Date()) return false;
    if (a.validTo && a.validTo < new Date()) return false;
    return true;
  });

  if (validAccess.length === 0) {
    return NextResponse.json(
      { error: "Ingen aktiv tilgang" },
      { status: 403 }
    );
  }

  // Open the first gate the user has access to
  // (could be enhanced to accept gate_id in request body)
  const gate = validAccess[0].space.gate;

  if (!gate.device) {
    return NextResponse.json(
      { error: "Ingen enhet tilkoblet" },
      { status: 400 }
    );
  }

  try {
    await sendGateCommand(gate.device.macAddress, "OPEN");
  } catch {
    return NextResponse.json(
      { error: "Kunne ikke åpne porten" },
      { status: 502 }
    );
  }

  await prisma.accessLog.create({
    data: {
      userId: apiToken.user.id,
      gateId: gate.id,
      method: "SIRI",
    },
  });

  return NextResponse.json({
    success: true,
    message: `${gate.name} åpnes`,
  });
}
