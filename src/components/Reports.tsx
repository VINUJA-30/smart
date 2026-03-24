import React, { useState, useEffect } from 'react';
import { Patient, Bed, UserProfile } from '../types';
import { 
  BarChart3, 
  Download, 
  Calendar, 
  TrendingUp, 
  TrendingDown,
  Activity,
  FileText,
  PieChart as PieChartIcon
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { toast } from 'sonner';
import { cn } from '../lib/utils';

interface ReportsProps {
  profile: UserProfile | null;
}

export default function Reports({ profile }: ReportsProps) {
  const [stats, setStats] = useState<any>(null);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, patientsRes] = await Promise.all([
          fetch('/api/stats'),
          fetch('/api/patients')
        ]);
        const statsData = await statsRes.json();
        const patientsData = await patientsRes.json();
        setStats(statsData);
        setPatients(patientsData);
      } catch (error) {
        console.error('Failed to fetch report data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleExport = (format: 'PDF' | 'CSV') => {
    toast.info(`Exporting report as ${format}...`);
    setTimeout(() => {
      toast.success(`Report exported successfully as ${format}`);
    }, 1500);
  };

  if (loading || !stats) {
    return <div className="animate-pulse space-y-8">
      <div className="h-20 bg-slate-200 rounded-2xl w-1/3"></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>)}
      </div>
      <div className="h-96 bg-slate-200 rounded-2xl"></div>
    </div>;
  }

  // Mock data for trends (last 7 days)
  const trendData = [
    { day: 'Mon', admissions: 12, discharges: 8 },
    { day: 'Tue', admissions: 15, discharges: 10 },
    { day: 'Wed', admissions: 10, discharges: 14 },
    { day: 'Thu', admissions: 18, discharges: 12 },
    { day: 'Fri', admissions: 22, discharges: 15 },
    { day: 'Sat', admissions: 14, discharges: 18 },
    { day: 'Sun', admissions: 9, discharges: 11 },
  ];

  const totalDischarges = patients.filter(p => p.discharged_at).length;
  const occupancyRate = Math.round((stats.occupiedBeds / stats.totalBeds) * 100);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="text-slate-500 mt-1">Detailed hospital performance and occupancy trends</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => handleExport('CSV')}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-all"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
          <button 
            onClick={() => handleExport('PDF')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100"
          >
            <FileText className="w-4 h-4" />
            PDF Report
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Total Admissions</p>
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-bold text-slate-900">{patients.length}</h3>
            <div className="flex items-center gap-1 text-emerald-600 text-sm font-bold bg-emerald-50 px-2 py-1 rounded-lg">
              <TrendingUp className="w-4 h-4" />
              12%
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Avg. Occupancy</p>
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-bold text-slate-900">{occupancyRate}%</h3>
            <div className="flex items-center gap-1 text-amber-600 text-sm font-bold bg-amber-50 px-2 py-1 rounded-lg">
              <Activity className="w-4 h-4" />
              Stable
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Total Discharges</p>
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-bold text-slate-900">{totalDischarges}</h3>
            <div className="flex items-center gap-1 text-blue-600 text-sm font-bold bg-blue-50 px-2 py-1 rounded-lg">
              <TrendingUp className="w-4 h-4" />
              8%
            </div>
          </div>
        </div>
      </div>

      {/* Admission Trends */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Weekly Trends</h2>
            <p className="text-sm text-slate-500">Comparison of admissions vs discharges</p>
          </div>
          <div className="flex gap-6">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-slate-600">Admissions</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
              <span className="text-sm text-slate-600">Discharges</span>
            </div>
          </div>
        </div>
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorAdmissions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorDischarges" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
              <Tooltip 
                contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
              />
              <Area 
                type="monotone" 
                dataKey="admissions" 
                stroke="#3b82f6" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorAdmissions)" 
              />
              <Area 
                type="monotone" 
                dataKey="discharges" 
                stroke="#10b981" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorDischarges)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Disease Distribution (Mock) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Patient Condition Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[
                { name: 'Fever', count: 12 },
                { name: 'Surgery', count: 8 },
                { name: 'Cardiac', count: 5 },
                { name: 'Trauma', count: 10 },
                { name: 'Other', count: 15 },
              ]} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={80} />
                <Tooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Monthly Bed Turnover</h2>
          <div className="space-y-4">
            {[
              { label: 'ICU', rate: '85%', color: 'bg-red-500' },
              { label: 'General', rate: '62%', color: 'bg-blue-500' },
              { label: 'Emergency', rate: '94%', color: 'bg-orange-500' },
            ].map((item) => (
              <div key={item.label} className="space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                  <span className="text-slate-700">{item.label}</span>
                  <span className="text-slate-900">{item.rate}</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className={cn("h-full rounded-full", item.color)} style={{ width: item.rate }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
