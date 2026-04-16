import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const userRole = (session.user as { role: string }).role;
  if (userRole === "USER") redirect("/open");

  const organizationId = (session.user as { organizationId: string })
    .organizationId;

  const [gateCount, userCount, deviceOnline, recentLogs] = await Promise.all([
    prisma.gate.count({ where: { organizationId } }),
    prisma.user.count({ where: { organizationId } }),
    prisma.device.count({
      where: { gate: { organizationId }, status: "ONLINE" },
    }),
    prisma.accessLog.findMany({
      where: { gate: { organizationId } },
      include: {
        user: { select: { name: true, email: true } },
        gate: { select: { name: true } },
      },
      orderBy: { timestamp: "desc" },
      take: 10,
    }),
  ]);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Porter" value={gateCount} />
        <StatCard label="Brukere" value={userCount} />
        <StatCard label="Enheter online" value={deviceOnline} />
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Siste aktivitet</h2>
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Bruker</th>
                <th className="px-4 py-3 text-left font-medium">Port</th>
                <th className="px-4 py-3 text-left font-medium">Metode</th>
                <th className="px-4 py-3 text-left font-medium">Tidspunkt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {recentLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3">{log.user.name}</td>
                  <td className="px-4 py-3">{log.gate.name}</td>
                  <td className="px-4 py-3">
                    <span className="inline-block rounded-full bg-blue-100 dark:bg-blue-900/30 px-2 py-0.5 text-xs font-medium text-blue-700 dark:text-blue-300">
                      {log.method}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {new Date(log.timestamp).toLocaleString("nb-NO")}
                  </td>
                </tr>
              ))}
              {recentLogs.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                    Ingen aktivitet ennå
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}
