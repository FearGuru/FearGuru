import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Ikke autentisert" }, { status: 401 });
  }

  const userId = (session.user as { id: string }).id;
  const userRole = (session.user as { role: string }).role;
  const organizationId = (session.user as { organizationId: string })
    .organizationId;

  // Admins see all gates in their org, users see only gates they have access to
  if (userRole === "ADMIN" || userRole === "SUPER_ADMIN") {
    const gates = await prisma.gate.findMany({
      where: { organizationId },
      include: { device: { select: { status: true } } },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(gates);
  }

  // Regular users: only gates they have parking space access to
  const accessRecords = await prisma.userAccess.findMany({
    where: {
      userId,
      validFrom: { lte: new Date() },
      OR: [{ validTo: null }, { validTo: { gte: new Date() } }],
    },
    include: {
      space: {
        include: {
          gate: {
            include: { device: { select: { status: true } } },
          },
        },
      },
    },
  });

  const gateMap = new Map<string, typeof accessRecords[0]["space"]["gate"]>();
  for (const access of accessRecords) {
    gateMap.set(access.space.gate.id, access.space.gate);
  }

  return NextResponse.json(Array.from(gateMap.values()));
}
