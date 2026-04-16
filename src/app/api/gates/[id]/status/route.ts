import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke autentisert" }, { status: 401 });
  }

  const gate = await prisma.gate.findUnique({
    where: { id },
    include: {
      device: true,
      organization: { select: { name: true } },
    },
  });

  if (!gate) {
    return NextResponse.json({ error: "Port ikke funnet" }, { status: 404 });
  }

  return NextResponse.json({
    id: gate.id,
    name: gate.name,
    location: gate.location,
    organization: gate.organization.name,
    device: gate.device
      ? {
          status: gate.device.status,
          firmwareVersion: gate.device.firmwareVersion,
          lastHeartbeat: gate.device.lastHeartbeat,
        }
      : null,
  });
}
