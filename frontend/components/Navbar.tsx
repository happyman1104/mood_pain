"use client";
import Link from "next/link";
import { Home, Users, NotebookPen } from "lucide-react";
export function Navbar() {
  return (
    <nav className="bg-white shadow-md py-3 px-6 flex justify-between items-center">
      <Link href="/" className="font-bold text-lg">🧠 Mood & Pain Tracker</Link>
      <div className="flex gap-6">
        <Link href="/" className="flex items-center gap-1"><Home size={18}/> Dashboard</Link>
        <Link href="/patients" className="flex items-center gap-1"><Users size={18}/> Pasien</Link>
        <Link href="/entries" className="flex items-center gap-1"><NotebookPen size={18}/> Catatan</Link>
      </div>
    </nav>
  );
}