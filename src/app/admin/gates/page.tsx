import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function GatesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const organizationId = (session.user as { organizationId: string })
    .organizationId;

  const gates = await prisma.gate.findMany({
    where: { organizationId },
    include: {
      device: true,
      _count: { select: { spaces: true, accessLogs: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Porter</h1>
      </div>

      <div className="grid gap-4">
        {gates.map((gate) => (
          <div
            key={gate.id}
            className="rounded-xl border border-gray-200 dark:border-gray-700 p-5 flex items-center justify-between"
          >
            <div>
              <h3 className="font-semibold">{gate.name}</h3>
              {gate.location && (
                <p className="text-sm text-gray-500">{gate.location}</p>
              )}
              <div className="flex gap-4 mt-2 text-xs text-gray-500">
                <span>{gate._count.spaces} plasser</span>
                <span>{gate._count.accessLogs} åpninger totalt</span>
              </div>
            </div>
            <div className="text-right">
              {gate.device ? (
                <div className="flex items-center gap-2">
                  <span
                    className={`h-3 w-3 rounded-full ${
                      gate.device.status === "ONLINE"
                        ? "bg-green-500"
                        : gate.device.status === "ERROR"
                          ? "bg-yellow-500"
                          : "bg-red-500"
                    }`}
                  />
                  <span className="text-sm">
                    {gate.device.status === "ONLINE"
                      ? "Online"
                      : gate.device.status === "ERROR"
                        ? "Feil"
                        : "Offline"}
                  </span>
                </div>
              ) : (
                <span className="text-sm text-gray-400">Ingen enhet</span>
              )}
              {gate.device && (
                <p className="text-xs text-gray-500 mt-1">
                  FW {gate.device.firmwareVersion}
                </p>
              )}
            </div>
          </div>
        ))}

        {gates.length === 0 && (
          <p className="text-center py-12 text-gray-500">
            Ingen porter registrert ennå.
          </p>
        )}
      </div>
    </div>
  );
}
