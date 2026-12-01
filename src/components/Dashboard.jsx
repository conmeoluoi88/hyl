import React from 'react';
import { formatVND } from '../utils/excelHelper';
import { TrendingUp, TrendingDown, Fuel, Percent } from 'lucide-react';

export default function Dashboard({ trips, fuelLogs, vetcList, repairList, payrollList, selectedMonth }) {
  const totalRev = trips.reduce((sum, t) => sum + Number(t.unit_price || 0), 0);
  const totalFuel = fuelLogs.reduce((sum, f) => sum + Number(f.amount || 0), 0);
  const totalLiters = fuelLogs.reduce((sum, f) => sum + Number(f.liters || 0), 0);
  const totalVetc = vetcList.reduce((sum, v) => sum + Number(v.total_after_vat || v.amount_before_vat * 1.08 || 0), 0);
  const totalRepair = repairList.reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const totalSalary = payrollList.reduce((sum, p) => sum + Number(p.total_payout || 0), 0);

  const totalCost = totalFuel + totalVetc + totalRepair + totalSalary;
  const profit = totalRev - totalCost;
  const margin = totalRev > 0 ? ((profit / totalRev) * 100).toFixed(1) : 0;

  const fuelByVehicle = fuelLogs.reduce((acc, log) => {
    const plate = log.license_plate || 'Chưa gắn xe';
    if (!acc[plate]) acc[plate] = { liters: 0, amount: 0 };
    acc[plate].liters += Number(log.liters || 0);
    acc[plate].amount += Number(log.amount || 0);
    return acc;
  }, {});

  const topFuelVehicles = Object.entries(fuelByVehicle)
    .map(([plate, data]) => ({ plate, ...data }))
    .sort((a, b) => b.amount - a.amount);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-obsidian-card p-5 rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">
            <span>Doanh thu vận tải</span>
            <TrendingUp size={16} className="text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900 dark:text-white mt-2">{formatVND(totalRev)}</div>
          <div className="text-xs text-emerald-500 mt-1">{trips.length} chuyến trong kỳ {selectedMonth}</div>
        </div>

        <div className="bg-white dark:bg-obsidian-card p-5 rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">
            <span>Tổng chi phí vận hành</span>
            <TrendingDown size={16} className="text-rose-500" />
          </div>
          <div className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-2">{formatVND(totalCost)}</div>
          <div className="text-xs text-slate-400 mt-1">Dầu + VETC + Sửa chữa + Lương</div>
        </div>

        <div className="bg-white dark:bg-obsidian-card p-5 rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">
            <span>Chi phí xăng dầu</span>
            <Fuel size={16} className="text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-2">{formatVND(totalFuel)}</div>
          <div className="text-xs text-slate-400 mt-1">Tiêu thụ: {totalLiters.toLocaleString('vi-VN')} lít</div>
        </div>

        <div className="bg-white dark:bg-obsidian-card p-5 rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm">
          <div className="flex justify-between items-center text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase">
            <span>Lợi nhuận gộp</span>
            <Percent size={16} className="text-blue-500" />
          </div>
          <div className={`text-2xl font-bold mt-2 ${profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
            {formatVND(profit)}
          </div>
          <div className="text-xs text-slate-400 mt-1">Tỷ suất lợi nhuận: {margin}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-obsidian-card p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm">
          <h3 className="font-bold text-slate-800 dark:text-white mb-4">Cơ cấu chi phí tháng {selectedMonth}</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between py-2.5 border-b border-slate-100 dark:border-obsidian-border">
              <span className="text-slate-600 dark:text-slate-300">Chi phí nhiên liệu (Dầu)</span>
              <span className="font-semibold dark:text-white">{formatVND(totalFuel)}</span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-slate-100 dark:border-obsidian-border">
              <span className="text-slate-600 dark:text-slate-300">Phí cầu đường VETC (Sau VAT 8%)</span>
              <span className="font-semibold dark:text-white">{formatVND(totalVetc)}</span>
            </div>
            <div className="flex justify-between py-2.5 border-b border-slate-100 dark:border-obsidian-border">
              <span className="text-slate-600 dark:text-slate-300">Chi phí sửa chữa & Bảo dưỡng</span>
              <span className="font-semibold dark:text-white">{formatVND(totalRepair)}</span>
            </div>
            <div className="flex justify-between py-2.5">
              <span className="text-slate-600 dark:text-slate-300">Quỹ lương & Thưởng lái xe</span>
              <span className="font-semibold dark:text-white">{formatVND(totalSalary)}</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-obsidian-card p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm">
          <h3 className="font-bold text-slate-800 dark:text-white mb-4">Top đầu xe tiêu thụ nhiên liệu</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 text-xs uppercase">
                <tr>
                  <th className="p-3 rounded-l-lg">Biển số</th>
                  <th className="p-3 text-right">Tổng lít</th>
                  <th className="p-3 text-right rounded-r-lg">Chi phí dầu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-obsidian-border">
                {topFuelVehicles.length === 0 ? (
                  <tr><td colSpan="3" className="p-4 text-center text-slate-400">Chưa có dữ liệu đổ dầu trong tháng</td></tr>
                ) : (
                  topFuelVehicles.map((v) => (
                    <tr key={v.plate}>
                      <td className="p-3 font-bold text-emerald-600 dark:text-emerald-400">{v.plate}</td>
                      <td className="p-3 text-right dark:text-slate-300">{v.liters.toLocaleString('vi-VN')} L</td>
                      <td className="p-3 text-right font-semibold dark:text-white">{formatVND(v.amount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
