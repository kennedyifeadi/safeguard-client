// src/App.js
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import type { ChartOptions } from 'chart.js';
import { ShieldCheck, CloudFog, Fuel, } from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function App() {
  const [data, setData] = useState<{ gas: number; distance: number }[]>([]);
  const [loading, setLoading] = useState(true);

  // Poll backend every 5 seconds
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('https://safeguard-backend-production.up.railway.app/api/data');
        setData(res.data);
        console.log(res.data)
        setLoading(false);
      } catch (err) {
        console.error("Error connecting to backend:", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Get Latest Data
  const latest = data.length > 0 ? data[data.length - 1] : { gas: 0, distance: 0 };
  // console.log(latest)
  
  // Calculate Fuel Percentage (Assuming 50L Tank Capacity for the progress bar)
  const fuelPercentage = Math.min((latest.distance / 50) * 100, 100);
  // console.log(fuelPercentage)
  // --- CHART CONFIGURATION ---
  const chartData = {
    labels: data.map((_, i) => `T-${data.length - i}`), // Mock timestamps
    datasets: [
      {
        label: 'Fuel Level (L)',
        data: data.map((d) => d.distance),
        borderColor: '#2563eb', // Brand Blue
        backgroundColor: (context: { chart: { ctx: CanvasRenderingContext2D | null } }): CanvasGradient | string => {
          const ctx = context.chart.ctx!;
          const gradient = ctx.createLinearGradient(0, 0, 0, 400);
          gradient.addColorStop(0, 'rgba(37, 99, 235, 0.2)');
          gradient.addColorStop(1, 'rgba(37, 99, 235, 0.0)');
          return gradient;
        },
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#2563eb',
            },
            {
        label: 'CO Level (ppm)',
        data: data.map((d: { gas: number; distance: number }) => d.gas),
        borderColor: '#f87171', // Red
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderDash: [5, 5],
        tension: 0.4,
        pointRadius: 0,
      },
    ],
  };

  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }, // We built a custom legend in UI
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: '#1e293b',
        titleFont: { family: 'Inter', size: 13 },
        bodyFont: { family: 'Inter', size: 13 },
      },
    },
    scales: {
      y: {
        grid: { borderDash: [4, 4], color: '#f1f5f9' } as any,
        ticks: { font: { family: 'Inter' }, color: '#94a3b8' },
        beginAtZero: true,
      },
      x: {
        grid: { display: false },
        ticks: { font: { family: 'Inter' }, color: '#94a3b8' },
      },
    },
    interaction: {
      mode: 'nearest',
      axis: 'x',
      intersect: false,
    },
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased">
      {/* 1. NAVBAR */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-lg shadow-blue-500/30">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">SafeGuard</h1>
              <p className="text-xs text-slate-400 font-medium">IoT MONITORING SYSTEM</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-full">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <span className="text-sm font-semibold text-emerald-700">System Online</span>
          </div>
        </div>
      </nav>

      {/* 2. MAIN CONTENT */}
      <main className="max-w-6xl mx-auto px-6 py-10">
        
        {/* Header */}
        <div className="mb-8 flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Generator Status</h2>
            <p className="text-slate-500 mt-1">Real-time analysis of fuel consumption and emissions.</p>
          </div>
          <div className="text-sm text-slate-400">
            Last updated: <span className="font-mono text-slate-600">{loading ? '...' : 'Just now'}</span>
          </div>
        </div>

        {/* 3. STAT CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          
          {/* CO Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${latest.gas > 1000 ? 'bg-red-100 text-red-600' : 'bg-red-50 text-red-500'}`}>
                <CloudFog size={24} />
              </div>
              <span className={`text-xs font-bold px-2 py-1 rounded-md ${latest.gas > 1000 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                {latest.gas > 1000 ? 'DANGER' : 'SAFE'}
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold text-slate-900">{loading ? '--' : latest.gas}</span>
              <span className="text-lg text-slate-400 font-medium">ppm</span>
            </div>
            <p className="text-sm text-slate-400 mt-2">Carbon Monoxide Level</p>
          </div>

          {/* Fuel Card */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-50 rounded-full opacity-50"></div>
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <Fuel size={24} />
              </div>
              <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-md">NORMAL</span>
            </div>
            <div className="flex items-baseline gap-2 relative z-10">
              <span className="text-4xl font-bold text-slate-900">{loading ? '--' : latest.distance}</span>
              <span className="text-lg text-slate-400 font-medium">Liters</span>
            </div>
            <p className="text-sm text-slate-400 mt-2 relative z-10">Current Fuel Capacity</p>
            
            {/* Progress Bar */}
            <div className="w-full bg-slate-100 rounded-full h-1.5 mt-4">
              <div 
                className="bg-blue-600 h-1.5 rounded-full transition-all duration-1000" 
                style={{ width: `${fuelPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* 4. CHART SECTION */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Trend History</h3>
              <p className="text-sm text-slate-400">Visualizing the last 10 sensor readings</p>
            </div>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                <span className="text-xs text-slate-600 font-medium">Fuel (L)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-400"></span>
                <span className="text-xs text-slate-600 font-medium">CO (ppm)</span>
              </div>
            </div>
          </div>
          
          <div className="h-80 w-full">
            <Line options={chartOptions} data={chartData} />
          </div>
        </div>

      </main>
    </div>
  );
}

export default App;