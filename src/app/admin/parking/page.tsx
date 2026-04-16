import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function ParkingPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");

  const organizationId = (session.user as { organizationId: string })
    .organizationId;

  const spaces = await prisma.parkingSpace.findMany({
    where: { organizationId },
    include: {
      gate: { select: { name: true } },
      access: {
        include: { user: { select: { name: true, email: true } } },
        where: {
          validFrom: { lte: new Date() },
          OR: [{ validTo: null }, { validTo: { gte: new Date() } }],
        },
      },
    },
    orderBy: { number: "asc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Parkeringsplasser</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {spaces.map((space) => (
          <div
            key={space.id}
            className="rounded-xl border border-gray-200 dark:border-gray-700 p-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">{space.number}</h3>
              <span className="text-xs text-gray-500">{space.gate.name}</span>
            </div>

            <div className="mt-3">
              {space.access.length > 0 ? (
                <div className="space-y-1">
                  <p className="text-xs text-gray-500 font-medium">
                    Tilgang:
                  </p>
                  {space.access.map((a) => (
                    <p key={a.id} className="text-sm">
                      {a.user.name}{" "}
                      <span className="text-gray-400">({a.user.email})</span>
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">Ingen tilgang tildelt</p>
              )}
            </div>
          </div>
        ))}

        {spaces.length === 0 && (
          <p className="col-span-full text-center py-12 text-gray-500">
            Ingen parkeringsplasser registrert.
          </p>
        )}
      </div>
    </div>
  );
}
