"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { API_URL } from "@/app/api";

export default function EntryForm() {
  const [form, setForm] = useState({ mood: "", pain_level: "", note: "" });
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/entries/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) alert("Data tersimpan!"); else alert("Gagal menyimpan data.");
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 bg-white rounded-xl shadow">
      <Input placeholder="Mood (misal: Happy, Sad...)" value={form.mood} onChange={(e)=>setForm({...form, mood:e.target.value})}/>
      <Input type="number" placeholder="Pain Level (0-10)" value={form.pain_level} onChange={(e)=>setForm({...form, pain_level:e.target.value})}/>
      <Textarea placeholder="Catatan tambahan" value={form.note} onChange={(e)=>setForm({...form, note:e.target.value})}/>
      <Button type="submit" className="w-full">Simpan</Button>
    </form>
  );
}