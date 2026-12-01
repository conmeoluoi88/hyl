import * as XLSX from 'xlsx';

export const formatVND = (amount) => {
  return new Intl.NumberFormat('vi-VN').format(Math.round(amount || 0)) + ' đ';
};

export const normalizeExcelDate = (rawDate) => {
  if (!rawDate) return null;
  if (typeof rawDate === 'number') {
    const date = new Date(Math.round((rawDate - 25569) * 86400 * 1000));
    return date.toISOString().split('T');
  }
  return String(rawDate).trim().replace(/^2206-/, '2026-');
};

export const parseTripsExcel = async (file) => {
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  const firstSheet = workbook.Sheets[workbook.SheetNames];
  const rows = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

  const validTrips = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const stt = Number(row);
    const tripDate = normalizeExcelDate(row);
    const plate = row ? String(row).trim().toUpperCase() : null;

    if (!isNaN(stt) && stt > 0 && tripDate && plate) {
      validTrips.push({
        trip_date: tripDate,
        license_plate: plate,
        vehicle_tag: row ? String(row).trim() : '',
        route_type: row ? String(row).trim().toUpperCase() : 'TUYẾN CHÍNH',
        route_name: row ? String(row).trim() : '',
        origin: row ? String(row).trim() : '',
        destination: row ? String(row).trim() : '',
        req_volume: Number(row) || 0,
        actual_volume: Number(row) || 0,
        billed_volume: Number(row) || 0,
        trip_count: Number(row) || 1,
        direction: row ? String(row).trim().toLowerCase() : 'một chiều',
        unit_price: Number(row) || 0,
        notes: row ? String(row).trim() : ''
      });
    }
  }
  return validTrips;
};

export const exportTripsToExcel = (trips, monthStr) => {
  const formatted = trips.map((t, index) => ({
    'STT': index + 1,
    'Ngày vận chuyển': t.trip_date,
    'Biển số': t.license_plate,
    'Tem xe': t.vehicle_tag,
    'Tuyến': t.route_type,
    'Tuyến vận chuyển': t.route_name,
    'Điểm đi': t.origin,
    'Điểm đến': t.destination,
    'Thể tích yêu cầu (m3)': t.req_volume,
    'Thể tích thực tế (m3)': t.actual_volume,
    'Thể tích tính phí (m3)': t.billed_volume,
    'Số chuyến': t.trip_count,
    'Số chiều': t.direction,
    'Đơn giá cố định (VNĐ)': t.unit_price,
    'Ghi chú': t.notes
  }));

  const ws = XLSX.utils.json_to_sheet(formatted);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'BangKeCuoc');
  XLSX.writeFile(wb, `BangKe_HYLLogistics_${monthStr}.xlsx`);
};
