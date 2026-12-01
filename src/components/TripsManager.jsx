import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { formatVND, parseTripsExcel } from '../utils/excelHelper';
import { UploadCloud } from 'lucide-react';

export default function TripsManager({ trips, onRefresh }) {
  const [importing, setImporting] = useState(false);

  const handleFileImport = async (e) => {
    const file = e.target.files;
    if (!file) return;

    setImporting(true);
    try {
      const parsedTrips = await parseTripsExcel(file);
      if (parsedTrips.length === 0) {
        alert('Không tìm thấy dữ liệu hợp lệ trong file Excel!');
        return;
      }

      const { error } = await supabase.from('trips').insert(parsedTrips);
      if (error) throw error;

      alert(`Đã nạp thành công ${parsedTrips.length} chuyến xe lên Supabase!`);
      onRefresh();
    } catch (err) {
      alert('Lỗi Import Excel: ' + err.message);
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  return (
    <div className="bg-white dark:bg-obsidian-card rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-200 dark:border-obsidian-border flex flex-wrap justify-between items-center gap-4">
        <div>
          <h3 className="font-bold text-slate-800 dark:text-white">Bảng kê cước vận chuyển (KGL Logistics)</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Hiển thị {trips.length} chuyến đã đồng bộ từ Supabase</p>
        </div>

        <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2 transition">
          <UploadCloud size={18} />
          <span>{importing ? 'Đang nạp dữ liệu...' : 'Import file Excel / CSV'}</span>
          <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileImport} disabled={importing} className="hidden" />
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs uppercase">
            <tr>
              <th className="p-3.5">Ngày</th>
              <th className="p-3.5">Biển số</th>
              <th className="p-3.5">Tem xe</th>
              <th className="p-3.5">Loại</th>
              <th className="p-3.5">Tuyến vận chuyển</th>
              <th className="p-3.5 text-center">m3</th>
              <th className="p-3.5">Số chiều</th>
              <th className="p-3.5 text-right">Đơn giá (VNĐ)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-obsidian-border">
            {trips.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="p-3.5 whitespace-nowrap dark:text-slate-300">{t.trip_date}</td>
                <td className="p-3.5 font-bold text-emerald-600 dark:text-emerald-400">{t.license_plate}</td>
                <td className="p-3.5 font-mono text-xs text-slate-500">{t.vehicle_tag}</td>
                <td className="p-3.5">
                  <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                    {t.route_type}
                  </span>
                </td>
                <td className="p-3.5 font-medium dark:text-slate-200">{t.route_name}</td>
                <td className="p-3.5 text-center dark:text-slate-300">{t.billed_volume}</td>
                <td className="p-3.5 dark:text-slate-300">{t.direction}</td>
                <td className="p-3.5 text-right font-bold text-emerald-600 dark:text-emerald-400">{formatVND(t.unit_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
