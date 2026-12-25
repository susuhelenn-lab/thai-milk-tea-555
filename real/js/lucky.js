// Lucky colour of the day: many Thais check it before getting dressed. The awning wears it, and orders that match tip double.
const L = (zh, th) => ({ zh, th });
const WEEK = [ // Sunday first, like Date.getDay()
  { day: L('星期日', 'วันอาทิตย์'), color: L('紅色', 'สีแดง'), hex: '#e2463c', cloth: [.62, .13, .08], what: L('加紅糖漿的飲料', 'เมนูน้ำแดง'), is: (o, d) => d.base === 'sala' },
  { day: L('星期一', 'วันจันทร์'), color: L('黃色', 'สีเหลือง'), hex: '#f0c53f', cloth: [.80, .50, .06], what: L('加檸檬的飲料', 'เมนูใส่มะนาว'), is: (o, d) => d.mix === 'lime' },
  { day: L('星期二', 'วันอังคาร'), color: L('粉紅色', 'สีชมพู'), hex: '#f08ab4', cloth: [.78, .24, .40], what: L('粉紅牛奶', 'นมเย็น'), is: o => o.drink === 'pinkmilk' },
  { day: L('星期三', 'วันพุธ'), color: L('綠色', 'สีเขียว'), hex: '#5fb56d', cloth: [.10, .38, .15], what: L('綠茶', 'เมนูชาเขียว'), is: (o, d) => d.base === 'green' },
  { day: L('星期四', 'วันพฤหัส'), color: L('橘色', 'สีส้ม'), hex: '#f08a35', cloth: [.80, .28, .05], what: L('泰式奶茶', 'ชาไทย'), is: o => o.drink === 'thaitea' },
  { day: L('星期五', 'วันศุกร์'), color: L('淺藍色', 'สีฟ้า'), hex: '#6fbbe6', cloth: [.05, .40, 1.25], what: L('正常冰的飲料', 'เมนูน้ำแข็งปกติ'), is: o => o.ice === 'normal' },
  { day: L('星期六', 'วันเสาร์'), color: L('紫色', 'สีม่วง'), hex: '#a682d6', cloth: [.30, .11, .72], what: L('加珍珠的飲料', 'เมนูใส่ไข่มุก'), is: o => o.topping === 'pearl' },
];
export const TODAY = WEEK[new Date().getDay()];
export const lucky = (o, drinks) => !!(o && TODAY.is(o, drinks[o.drink] || {}));
/** days in a row the player opened the stall, counted once a day */
export function streak(store) {
  const day = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, now = new Date(), y = new Date(now); y.setDate(y.getDate() - 1);
  const s = store.get('days', null) || {}, t = day(now); if (s.last !== t) { s.n = s.last === day(y) ? (s.n || 0) + 1 : 1; s.last = t; store.set('days', s); } return s.n;
}
export const TEXT = { title: L('今天的幸運色', 'สีมงคลวันนี้'), twice: L('小費加倍', 'ทิปสองเท่า'), hit: L('幸運色！小費加倍', 'ถูกสีมงคล! ทิปสองเท่า'), tag: L('幸運 ×2', 'มงคล ×2'), row: n => L(`連續開攤 ${n} 天`, `เปิดร้าน ${n} วันติด`) };
