import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function UsersPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const organizationId = (session.user as { organizationId: string })
    .organizationId;

  const users = await prisma.user.findMany({
    where: { organizationId },
    include: {
      _count: { select: { access: true, accessLogs: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Brukere</h1>
      </div>

      <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Navn</th>
              <th className="px-4 py-3 text-left font-medium">E-post</th>
              <th className="px-4 py-3 text-left font-medium">Rolle</th>
              <th className="px-4 py-3 text-left font-medium">Plasser</th>
              <th className="px-4 py-3 text-left font-medium">Åpninger</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-4 py-3 font-medium">{user.name}</td>
                <td className="px-4 py-3 text-gray-500">{user.email}</td>
                <td className="px-4 py-3">
                  <RoleBadge role={user.role} />
                </td>
                <td className="px-4 py-3">{user._count.access}</td>
                <td className="px-4 py-3">{user._count.accessLogs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const styles: Record<string, string> = {
    SUPER_ADMIN:
      "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300",
    ADMIN:
      "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
    USER: "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300",
  };

  const labels: Record<string, string> = {
    SUPER_ADMIN: "Super Admin",
    ADMIN: "Admin",
    USER: "Bruker",
  };

  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${styles[role] || styles.USER}`}
    >
      {labels[role] || role}
    </span>
  );
}
