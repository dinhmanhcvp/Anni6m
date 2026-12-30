// Bậc nét tự động: hạ khi máy vẽ không kịp, thử lên lại khi êm lâu; bậc nào thử rồi vẫn chậm thì thôi không thử nữa trong lần chơi đó.
export interface SoNhip {
  giua: number;
  xau: number;
}
export class BacNet {
  private xauLien = 0;
  private emLau = 0;
  private hoan = 3;
  private thu: { giua: number; muc: number } | null = null;
  private tran: number;
  private vuaLen = -1;
  private choLen = 24;
  private khoa30 = false;
  constructor(
    thap: number,
    private cao: number,
  ) {
    this.tran = thap;
  }
  /** Vừa có việc nặng không do máy chậm (nạp nơi mới, mở lại từ nền): bỏ qua một lúc. */
  cho(giay: number) {
    this.hoan = Math.max(this.hoan, giay);
  }
  /** Gọi mỗi 0,75 giây. Trả về bậc mới, hoặc null là giữ nguyên. `yen`: đang đứng yên, đổi bậc lúc này không ai thấy. */
  xet(q: SoNhip, muc: number, giay: number, yen: boolean): number | null {
    if (this.hoan > 0) {
      this.hoan -= giay;
      return null;
    }
    // đã biết máy đang tự giữ 30 hình thì thôi thử, tới khi nhịp đổi
    if (this.khoa30) {
      if (Math.abs(q.giua - 33.3) < 1.6 && q.xau < 40) return null;
      this.khoa30 = false;
    }
    const cham = q.giua > 18.6,
      khung = q.xau > 30;
    if (cham || khung) {
      this.emLau = 0;
      this.xauLien++;
      // rất chậm thì hạ ngay, chỉ hơi vấp thì đợi thấy hai lần liền
      if (q.giua < 25 && this.xauLien < 2) return null;
      this.xauLien = 0;
      // hạ hai nấc mà nhịp vẫn đứng yên ở 30 hình: máy đang tự giữ nhịp thấp (chế độ nguồn điện thấp), trả lại nét
      if (this.thu && Math.abs(q.giua - 33.3) < 1.6 && q.xau < 37 && muc >= this.thu.muc + 2) {
        const m = this.thu.muc;
        this.thu = null;
        this.khoa30 = true;
        return m;
      }
      if (muc >= this.cao) return null;
      if (this.vuaLen === muc) {
        this.tran = muc + 1;
        this.vuaLen = -1;
        this.choLen = 60;
      }
      this.thu ??= { giua: q.giua, muc };
      this.hoan = 1.3;
      return muc + 1;
    }
    this.xauLien = 0;
    this.thu = null;
    if (q.giua < 17.6 && q.xau < 21) this.emLau += giay;
    else this.emLau = Math.max(0, this.emLau - giay * 2);
    if (this.vuaLen === muc && this.emLau > 15) this.vuaLen = -1;
    if (yen && muc > this.tran && this.emLau > this.choLen) {
      this.emLau = 0;
      this.vuaLen = muc - 1;
      this.hoan = 1.3;
      return muc - 1;
    }
    return null;
  }
}
