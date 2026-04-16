import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendGateCommand } from "@/lib/mqtt";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Authenticate user
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke autentisert" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const userRole = (session.user as { role: string }).role;

  // Get gate with device
  const gate = await prisma.gate.findUnique({
    where: { id },
    include: { device: true, spaces: true },
  });

  if (!gate) {
    return NextResponse.json({ error: "Port ikke funnet" }, { status: 404 });
  }

  if (!gate.device) {
    return NextResponse.json(
      { error: "Ingen enhet tilkoblet denne porten" },
      { status: 400 }
    );
  }

  // Check access (admins can always open, users need UserAccess)
  if (userRole === "USER") {
    const spaceIds = gate.spaces.map((s) => s.id);
    const access = await prisma.userAccess.findFirst({
      where: {
        userId,
        spaceId: { in: spaceIds },
        validFrom: { lte: new Date() },
        OR: [{ validTo: null }, { validTo: { gte: new Date() } }],
      },
    });

    if (!access) {
      return NextResponse.json(
        { error: "Du har ikke tilgang til denne porten" },
        { status: 403 }
      );
    }
  }

  // Rate limiting: max 5 opens per minute per user
  const oneMinuteAgo = new Date(Date.now() - 60_000);
  const recentOpens = await prisma.accessLog.count({
    where: {
      userId,
      gateId: id,
      timestamp: { gte: oneMinuteAgo },
    },
  });

  if (recentOpens >= 5) {
    return NextResponse.json(
      { error: "For mange forsøk. Vent ett minutt." },
      { status: 429 }
    );
  }

  // Send command to ESP32 via MQTT
  try {
    await sendGateCommand(gate.device.macAddress, "OPEN");
  } catch {
    return NextResponse.json(
      { error: "Kunne ikke kommunisere med enheten" },
      { status: 502 }
    );
  }

  // Log access
  await prisma.accessLog.create({
    data: {
      userId,
      gateId: id,
      method: "PWA",
    },
  });

  return NextResponse.json({ success: true, message: "Port åpnes" });
}
