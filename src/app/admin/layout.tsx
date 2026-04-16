import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1">
      <nav className="hidden md:flex w-64 flex-col border-r border-gray-200 dark:border-gray-700 p-6 space-y-1">
        <h2 className="text-lg font-bold mb-4">GateGuard Admin</h2>
        <NavLink href="/admin">Dashboard</NavLink>
        <NavLink href="/admin/gates">Porter</NavLink>
        <NavLink href="/admin/users">Brukere</NavLink>
        <NavLink href="/admin/parking">Parkeringsplasser</NavLink>
        <NavLink href="/admin/devices">Enheter</NavLink>
        <NavLink href="/admin/logs">Tilgangslogg</NavLink>
      </nav>
      <main className="flex-1 p-6 overflow-auto">{children}</main>
    </div>
  );
}

function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
    >
      {children}
    </Link>
  );
}
