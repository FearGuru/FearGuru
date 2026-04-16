import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LogsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const organizationId = (session.user as { organizationId: string })
    .organizationId;

  const logs = await prisma.accessLog.findMany({
    where: { gate: { organizationId } },
    include: {
      user: { select: { name: true, email: true } },
      gate: { select: { name: true } },
    },
    orderBy: { timestamp: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tilgangslogg</h1>

      <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Tidspunkt</th>
              <th className="px-4 py-3 text-left font-medium">Bruker</th>
              <th className="px-4 py-3 text-left font-medium">Port</th>
              <th className="px-4 py-3 text-left font-medium">Metode</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="px-4 py-3 text-gray-500">
                  {new Date(log.timestamp).toLocaleString("nb-NO")}
                </td>
                <td className="px-4 py-3">
                  <div>{log.user.name}</div>
                  <div className="text-xs text-gray-500">{log.user.email}</div>
                </td>
                <td className="px-4 py-3">{log.gate.name}</td>
                <td className="px-4 py-3">
                  <MethodBadge method={log.method} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MethodBadge({ method }: { method: string }) {
  const styles: Record<string, string> = {
    PWA: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
    SIRI: "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300",
    GOOGLE: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300",
    APPLE_HOME: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
    API: "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300",
  };

  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${styles[method] || styles.API}`}
    >
      {method}
    </span>
  );
}
