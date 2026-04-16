"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Gate {
  id: string;
  name: string;
  location: string | null;
  device: {
    status: string;
  } | null;
}

export default function OpenGate() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [gates, setGates] = useState<Gate[]>([]);
  const [opening, setOpening] = useState<string | null>(null);
  const [result, setResult] = useState<{
    gateId: string;
    success: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/gates")
        .then((r) => r.json())
        .then(setGates)
        .catch(() => {});
    }
  }, [status]);

  async function openGate(gateId: string) {
    setOpening(gateId);
    setResult(null);

    try {
      const res = await fetch(`/api/gates/${gateId}/open`, { method: "POST" });
      const data = await res.json();

      setResult({
        gateId,
        success: res.ok,
        message: data.message || data.error,
      });
    } catch {
      setResult({
        gateId,
        success: false,
        message: "Nettverksfeil. Prøv igjen.",
      });
    } finally {
      setOpening(null);
    }
  }

  if (status === "loading") {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-gray-500">Laster...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col px-4 py-8">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Mine porter</h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Hei, {session?.user?.name}
          </p>
        </div>

        {gates.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>Ingen porter tilgjengelig.</p>
            <p className="text-sm mt-1">Kontakt administrator for tilgang.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {gates.map((gate) => (
              <div
                key={gate.id}
                className="rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4"
              >
                <div>
                  <h2 className="text-lg font-semibold">{gate.name}</h2>
                  {gate.location && (
                    <p className="text-sm text-gray-500">{gate.location}</p>
                  )}
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`inline-block h-2 w-2 rounded-full ${
                        gate.device?.status === "ONLINE"
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    />
                    <span className="text-xs text-gray-500">
                      {gate.device?.status === "ONLINE"
                        ? "Tilkoblet"
                        : "Frakoblet"}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => openGate(gate.id)}
                  disabled={
                    opening === gate.id ||
                    gate.device?.status !== "ONLINE"
                  }
                  className="w-full rounded-xl bg-green-600 px-6 py-4 text-xl font-bold text-white hover:bg-green-700 disabled:opacity-50 active:scale-95 transition-all"
                >
                  {opening === gate.id ? "Åpner..." : "Åpne port"}
                </button>

                {result && result.gateId === gate.id && (
                  <div
                    className={`rounded-lg p-3 text-sm text-center ${
                      result.success
                        ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400"
                        : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400"
                    }`}
                  >
                    {result.message}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
