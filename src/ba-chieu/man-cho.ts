// Màn mở cửa: dòng chữ và một vạch nhỏ đầy dần, chỉ hiện vạch khi phải đợi lâu hơn một chút.
import { h } from '../giao-dien/chung';

export function moManCho(goc: HTMLElement) {
  const man = goc.querySelector<HTMLElement>('.man-che') ?? h('div', { class: 'man-che' }),
    day = h('i', {}),
    vach = h('span', { class: 'vach-cho', 'aria-hidden': 'true' }, day);
  man.replaceChildren(h('span', { class: 'chu-cho' }, 'Đang mở cửa', vach));
  if (!man.parentElement) goc.append(man);
  let k = 0;
  /** Tới mức `d` (0 tới 1), không bao giờ lùi. */
  const toi = (d: number) => {
    k = Math.max(k, d);
    day.style.transform = `scaleX(${k})`;
  };
  toi(0.06);
  return { man, toi };
}
