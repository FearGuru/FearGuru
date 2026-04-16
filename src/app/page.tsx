import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4">
      <div className="text-center space-y-6">
        <div className="text-6xl">🚗</div>
        <h1 className="text-4xl font-bold tracking-tight">GateGuard</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-md">
          Smart portåpner for boligselskap. Åpne garasjeporten med mobilen,
          Siri eller Google Assistant.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/open"
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-8 py-4 text-lg font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            Åpne port
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center rounded-xl border-2 border-gray-300 dark:border-gray-600 px-8 py-4 text-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Administrer
          </Link>
        </div>
      </div>
    </div>
  );
}
