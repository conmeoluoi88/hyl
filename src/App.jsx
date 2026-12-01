import React, { useState, useEffect } from 'react';
import { supabase } from './lib/supabaseClient';
import { exportTripsToExcel } from './utils/excelHelper';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TripsManager from './components/TripsManager';
import FuelManager from './components/FuelManager';
import { Sun, Moon, Download, RefreshCw } from 'lucide-react';

export default function App() {
  const [isDark, setIsDark] = useState(() => localStorage.getItem('hyl_theme') !== 'light');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedMonth, setSelectedMonth] = useState('2026-10');
  const [loading, setLoading] = useState(false);

  const [vehicles, setVehicles] = useState([]);
  const [trips, setTrips] = useState([]);
  const [fuelLogs, setFuelLogs] = useState([]);
  const [vetcList, setVetcList] = useState([]);
  const [repairList, setRepairList] = useState([]);
  const [payrollList, setPayrollList] = useState([]);

// Kiểm tra nhanh kết nối Supabase
supabase.from('vehicles').select('count', { count: 'exact', head: true })
  .then(({ error }) => {
    if (error) console.error('❌ Lỗi kết nối Supabase:', error.message);
    else console.log('✅ ReactJS đã kết nối thành công tới Supabase!');
  });


  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('hyl_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('hyl_theme', 'light');
    }
  }, [isDark]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const startDate = `${selectedMonth}-01`;
      const endDate = `${selectedMonth}-31`;

      const [vRes, tRes, fRes, vetcRes, repRes, payRes] = await Promise.all([
        supabase.from('vehicles').select('*').order('license_plate'),
        supabase.from('trips').select('*').gte('trip_date', startDate).lte('trip_date', endDate).order('trip_date', { ascending: false }),
        supabase.from('fuel_logs').select('*').gte('fuel_date', startDate).lte('fuel_date', endDate).order('fuel_date', { ascending: false }),
        supabase.from('vetc_expenses').select('*').eq('month_year', selectedMonth),
        supabase.from('repair_expenses').select('*').eq('month_year', selectedMonth),
        supabase.from('payrolls').select('*').eq('month_year', selectedMonth),
      ]);

      if (vRes.data) setVehicles(vRes.data);
      if (tRes.data) setTrips(tRes.data);
      if (fRes.data) setFuelLogs(fRes.data);
      if (vetcRes.data) setVetcList(vetcRes.data);
      if (repRes.data) setRepairList(repRes.data);
      if (payRes.data) setPayrollList(payRes.data);
    } catch (error) {
      console.error('Lỗi tải dữ liệu:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, [selectedMonth]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-100 dark:bg-obsidian-bg text-slate-900 dark:text-slate-100 transition-colors">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        <header className="flex flex-wrap justify-between items-center gap-4 mb-6 bg-white dark:bg-obsidian-card p-4 rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm">
          <div>
            <h1 className="text-lg md:text-xl font-bold">HỆ THỐNG QUẢN LÝ VẬN TẢI HYL LOGISTICS</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Đồng bộ trực tiếp PostgreSQL Cloud • Chế độ {isDark ? 'Obsidian Midnight' : 'Sáng'}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-xl px-3 py-2 text-sm font-medium"
            >
              <option value="2026-10">Tháng 10/2026</option>
              <option value="2026-11">Tháng 11/2026</option>
              <option value="2026-01">Tháng 01/2026</option>
            </select>

            <button
              onClick={fetchAllData}
              title="Làm mới dữ liệu"
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              <RefreshCw size={18} className={loading ? 'animate-spin text-emerald-500' : ''} />
            </button>

            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {isDark ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-slate-700" />}
            </button>

            <button
              onClick={() => exportTripsToExcel(trips, selectedMonth)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 shadow-sm transition"
            >
              <Download size={16} />
              <span>Xuất Excel</span>
            </button>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <Dashboard
            trips={trips}
            fuelLogs={fuelLogs}
            vetcList={vetcList}
            repairList={repairList}
            payrollList={payrollList}
            selectedMonth={selectedMonth}
          />
        )}

        {activeTab === 'trips' && <TripsManager trips={trips} onRefresh={fetchAllData} />}

        {activeTab === 'fuel' && <FuelManager fuelLogs={fuelLogs} vehicles={vehicles} onRefresh={fetchAllData} />}

        {(activeTab === 'vetc' || activeTab === 'payroll') && (
          <div className="bg-white dark:bg-obsidian-card p-8 rounded-2xl border border-slate-200 dark:border-obsidian-border text-center text-slate-400">
            Phân hệ đang kết nối dữ liệu từ bảng <code className="text-emerald-400">{activeTab === 'vetc' ? 'vetc_expenses & repair_expenses' : 'payrolls'}</code> trên Supabase.
          </div>
        )}
      </main>
    </div>
  );
}
