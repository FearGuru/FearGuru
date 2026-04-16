import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DevicesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const organizationId = (session.user as { organizationId: string })
    .organizationId;

  const devices = await prisma.device.findMany({
    where: { gate: { organizationId } },
    include: {
      gate: { select: { name: true } },
    },
    orderBy: { gate: { name: "asc" } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Enheter (ESP32)</h1>

      <div className="grid gap-4">
        {devices.map((device) => (
          <div
            key={device.id}
            className="rounded-xl border border-gray-200 dark:border-gray-700 p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">{device.gate.name}</h3>
                <p className="text-sm text-gray-500 font-mono">
                  MAC: {device.macAddress}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`h-3 w-3 rounded-full ${
                    device.status === "ONLINE"
                      ? "bg-green-500"
                      : device.status === "ERROR"
                        ? "bg-yellow-500"
                        : "bg-red-500"
                  }`}
                />
                <span className="text-sm font-medium">{device.status}</span>
              </div>
            </div>

            <div className="mt-3 flex gap-6 text-xs text-gray-500">
              <span>Firmware: {device.firmwareVersion}</span>
              <span>
                Siste heartbeat:{" "}
                {device.lastHeartbeat
                  ? new Date(device.lastHeartbeat).toLocaleString("nb-NO")
                  : "Aldri"}
              </span>
            </div>

            <div className="mt-4 flex gap-2">
              <form action={`/api/gates/${device.gateId}/restart`} method="POST">
                <button
                  type="submit"
                  className="rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-1.5 text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Restart enhet
                </button>
              </form>
            </div>
          </div>
        ))}

        {devices.length === 0 && (
          <p className="text-center py-12 text-gray-500">
            Ingen enheter registrert.
          </p>
        )}
      </div>
    </div>
  );
}
