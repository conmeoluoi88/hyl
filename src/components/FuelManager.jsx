import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { formatVND } from '../utils/excelHelper';
import { PlusCircle, Trash2 } from 'lucide-react';

export default function FuelManager({ fuelLogs, vehicles, onRefresh }) {
  const [form, setForm] = useState({
    fuel_date: new Date().toISOString().split('T'),
    license_plate: vehicles?.license_plate || '89H12484',
    payment_type: 'Tiền mặt',
    liters: '',
    amount: '',
    notes: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.liters || !form.amount) return;
    setSubmitting(true);

    const { error } = await supabase.from('fuel_logs').insert([{
      fuel_date: form.fuel_date,
      license_plate: form.license_plate,
      payment_type: form.payment_type,
      liters: Number(form.liters),
      amount: Number(form.amount),
      notes: form.notes
    }]);

    setSubmitting(false);
    if (error) {
      alert('Lỗi lưu phiếu dầu: ' + error.message);
    } else {
      setForm({ ...form, liters: '', amount: '', notes: '' });
      onRefresh();
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Xóa phiếu đổ dầu này?')) return;
    await supabase.from('fuel_logs').delete().eq('id', id);
    onRefresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="bg-white dark:bg-obsidian-card p-6 rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm">
        <h3 className="font-bold text-slate-800 dark:text-white mb-4 text-sm uppercase tracking-wider">
          + Nhập phiếu đổ dầu mới
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <input
            type="date"
            value={form.fuel_date}
            onChange={(e) => setForm({ ...form, fuel_date: e.target.value })}
            className="border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 dark:text-white rounded-xl px-3 py-2.5 text-sm"
            required
          />
          <select
            value={form.license_plate}
            onChange={(e) => setForm({ ...form, license_plate: e.target.value })}
            className="border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 dark:text-white rounded-xl px-3 py-2.5 text-sm font-semibold"
          >
            {vehicles.map((v) => (
              <option key={v.license_plate} value={v.license_plate}>{v.license_plate}</option>
            ))}
          </select>
          <select
            value={form.payment_type}
            onChange={(e) => setForm({ ...form, payment_type: e.target.value })}
            className="border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 dark:text-white rounded-xl px-3 py-2.5 text-sm"
          >
            <option value="Tiền mặt">Đổ dầu tiền mặt</option>
            <option value="Công nợ Triệu Khôi">Công nợ Triệu Khôi</option>
          </select>
          <input
            type="number"
            step="0.01"
            placeholder="Số lít (VD: 115)"
            value={form.liters}
            onChange={(e) => setForm({ ...form, liters: e.target.value })}
            className="border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 dark:text-white rounded-xl px-3 py-2.5 text-sm"
            required
          />
          <input
            type="number"
            placeholder="Thành tiền (VNĐ)"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 dark:text-white rounded-xl px-3 py-2.5 text-sm"
            required
          />
          <button
            type="submit"
            disabled={submitting}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl px-4 py-2.5 text-sm flex items-center justify-center gap-2 transition"
          >
            <PlusCircle size={16} />
            <span>{submitting ? 'Đang lưu...' : 'Lưu phiếu'}</span>
          </button>
        </div>
      </form>

      <div className="bg-white dark:bg-obsidian-card rounded-2xl border border-slate-200 dark:border-obsidian-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs uppercase">
              <tr>
                <th className="p-4">Ngày đổ</th>
                <th className="p-4">Biển số</th>
                <th className="p-4">Nội dung thanh toán</th>
                <th className="p-4 text-right">Số lít</th>
                <th className="p-4 text-right">Đơn giá/lít</th>
                <th className="p-4 text-right">Thành tiền</th>
                <th className="p-4 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-obsidian-border">
              {fuelLogs.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="p-4 dark:text-slate-300">{item.fuel_date}</td>
                  <td className="p-4 font-bold text-emerald-600 dark:text-emerald-400">{item.license_plate}</td>
                  <td className="p-4 dark:text-slate-300">{item.payment_type}</td>
                  <td className="p-4 text-right font-semibold dark:text-white">{item.liters} L</td>
                  <td className="p-4 text-right text-slate-500">{formatVND(item.amount / item.liters)}</td>
                  <td className="p-4 text-right font-bold text-amber-600 dark:text-amber-400">{formatVND(item.amount)}</td>
                  <td className="p-4 text-center">
                    <button onClick={() => handleDelete(item.id)} className="text-rose-500 hover:text-rose-400 p-1">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
