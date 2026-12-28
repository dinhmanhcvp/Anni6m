// Tên các lưới của một bộ váy cưới, để riêng cho khỏi vòng nhập lẫn nhau.
import type { BoCuoi } from '../luu';
export const phanCuoi = (b: BoCuoi) => [b.than, b.chan, b.tay, b.khan].filter(Boolean);
