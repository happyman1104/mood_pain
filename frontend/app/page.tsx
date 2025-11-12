"use client";

import { useState, useEffect } from "react";

export default function Home() {
  const [message, setMessage] = useState<string>("Loading...");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const testConnection = async () => {
      try {
        const response = await fetch("http://localhost:8000/api/ping");
        const data = await response.json();
        setMessage(`✅ Backend connected: ${data.message}`);
      } catch (err) {
        setError("❌ Failed to connect to backend");
        console.error("Connection error:", err);
      }
    };

    testConnection();
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-col items-center justify-center gap-8 p-8">
        <h1 className="text-4xl font-bold text-black dark:text-zinc-50">
          Mood and Pain Tracker
        </h1>

        <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-4 text-xl font-semibold">Backend Connection Test</h2>

          {error ? (
            <p className="text-red-600">{error}</p>
          ) : (
            <p className="text-green-600">{message}</p>
          )}

          <div className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
            <p>Frontend: Next.js + Shadcn/UI + Tailwind CSS</p>
            <p>Backend: FastAPI + SQLite</p>
          </div>
        </div>

        <div className="text-center">
          <h3 className="mb-2 text-lg font-semibold">Project Setup Complete! 🎉</h3>
          <p className="text-zinc-600 dark:text-zinc-400 mb-4">
            Sprint 1 & 2已完成 - Frontend和Backend已成功连接
          </p>
          <div className="flex flex-col gap-2">
            <a
              href="/admin/patients"
              className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
            >
              Go to Patients Management
            </a>
            <p className="text-xs text-zinc-500">
              Test CRUD operations, create patients, and generate QR codes
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
