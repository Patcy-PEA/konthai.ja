/**
 * จัดป้ายในแถวเดียวไม่ให้ซ้อนกัน: รับจุดกลางที่อยากอยู่กับความกว้าง คืนจุดกลางใหม่ในลำดับเดิม
 * ดันขวาก่อนแล้วดันกลับจากขอบขวา (ความกว้างรวมต้องไม่เกินที่ว่าง)
 */
export function spread(want: number[], width: number[], lo: number, hi: number, gap: number): number[] {
  const out = [...want], order = want.map((_, i) => i).sort((a, b) => want[a]! - want[b]!);
  let edge = lo;
  for (const i of order) { out[i] = Math.max(out[i]!, edge + width[i]! / 2); edge = out[i]! + width[i]! / 2 + gap; }
  edge = hi;
  for (const i of [...order].reverse()) { out[i] = Math.min(out[i]!, edge - width[i]! / 2); edge = out[i]! - width[i]! / 2 - gap; }
  return out;
}
