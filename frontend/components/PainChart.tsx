"use client";
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from "recharts";
const data = [
  { date: "Senin", pain: 3 },
  { date: "Selasa", pain: 4 },
  { date: "Rabu", pain: 6 },
  { date: "Kamis", pain: 7 },
  { date: "Jumat", pain: 5 },
];
export default function PainChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorPain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <XAxis dataKey="date" />
        <YAxis domain={[0, 10]} />
        <Tooltip />
        <CartesianGrid strokeDasharray="3 3" />
        <Area type="monotone" dataKey="pain" stroke="#ef4444" fillOpacity={1} fill="url(#colorPain)" />
      </AreaChart>
    </ResponsiveContainer>
  );
}