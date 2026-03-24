import React, { useState, useEffect } from 'react';
import { Bed, Patient } from '../types';
import { 
  BedDouble, 
  Users, 
  CheckCircle2, 
  AlertCircle,
  Activity,
  TrendingUp
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { cn } from '../lib/utils';

export default function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats');
        const data = await response.json();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    const interval = setInterval(fetchStats, 5000); // Poll every 5s for "real-time"
    return () => clearInterval(interval);
  }, []);

  if (loading || !stats) {
    return <div className="animate-pulse space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="h-80 bg-slate-200 rounded-2xl"></div>
        <div className="h-80 bg-slate-200 rounded-2xl"></div>
      </div>
    </div>;
  }

  const wardData = stats.wardStats.map((w: any) => ({
    name: w.ward_type,
    total: w.total,
    available: w.available
  }));

  const occupancyData = [
    { name: 'Occupied', value: stats.occupiedBeds },
    { name: 'Available', value: stats.availableBeds },
  ];

  const COLORS = ['#3b82f6', '#e2e8f0'];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-slate-900">Hospital Overview</h1>
        <p className="text-slate-500 mt-1">Real-time bed occupancy and patient status</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Beds" 
          value={stats.totalBeds} 
          icon={BedDouble} 
          color="blue"
          trend="Hospital Capacity"
        />
        <StatCard 
          title="Available" 
          value={stats.availableBeds} 
          icon={CheckCircle2} 
          color="emerald"
          trend="Ready for admission"
        />
        <StatCard 
          title="Occupied" 
          value={stats.occupiedBeds} 
          icon={Activity} 
          color="amber"
          trend={`${Math.round((stats.occupiedBeds / stats.totalBeds) * 100)}% occupancy`}
        />
        <StatCard 
          title="Total Patients" 
          value={stats.activePatients} 
          icon={Users} 
          color="indigo"
          trend="Active records"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Ward Distribution */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-800">Ward Distribution</h2>
            <div className="flex gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Total</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                <span>Available</span>
              </div>
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="total" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={40} />
                <Bar dataKey="available" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Occupancy Rate */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <h2 className="text-lg font-bold text-slate-800 mb-6">Occupancy Rate</h2>
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={occupancyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {occupancyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center mt-4">
              <p className="text-3xl font-bold text-slate-900">
                {Math.round((stats.occupiedBeds / stats.totalBeds) * 100)}%
              </p>
              <p className="text-sm text-slate-500">Overall Occupancy</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Alerts */}
      {stats.availableBeds < 5 && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-4 text-red-700">
          <AlertCircle className="w-6 h-6" />
          <div>
            <p className="font-bold">Critical Bed Shortage</p>
            <p className="text-sm">Only {stats.availableBeds} beds available across all wards. Consider redirecting emergency cases.</p>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, trend }: any) {
  const colorClasses: any = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    indigo: "bg-indigo-50 text-indigo-600",
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", colorClasses[color])}>
          <Icon className="w-6 h-6" />
        </div>
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{title}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <h3 className="text-3xl font-bold text-slate-900">{value}</h3>
        <p className="text-xs text-slate-500 font-medium">{trend}</p>
      </div>
    </div>
  );
}
