import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

const data = [{ day: 'Mon', revenue: 12000 }, { day: 'Tue', revenue: 16000 }, { day: 'Wed', revenue: 15000 }, { day: 'Thu', revenue: 18000 }, { day: 'Fri', revenue: 22000 }, { day: 'Sat', revenue: 24000 }, { day: 'Sun', revenue: 20000 }]

export const SalesChart = () => (
  <div className="h-64 w-full"><ResponsiveContainer><LineChart data={data}><XAxis dataKey="day" /><YAxis /><Tooltip /><Line dataKey="revenue" stroke="currentColor" strokeWidth={2} /></LineChart></ResponsiveContainer></div>
)
