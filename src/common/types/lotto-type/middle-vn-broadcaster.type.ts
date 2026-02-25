export enum EMiddleVnBroadcaster {
  binh_dinh = 'Bình Định',
  da_nang = 'Đà Nẵng',
  dac_lac = 'Đắc Lắc',
  dac_nong = 'Đắc Nông',
  gia_lai = 'Gia Lai',
  khanh_hoa = 'Khánh Hòa',
  kon_tum = 'Kon Tum',
  ninh_thuan = 'Ninh Thuận',
  phu_yen = 'Phú Yên',
  quang_binh = 'Quảng Bình',
  quang_ngai = 'Quảng Ngãi',
  quang_nam = 'Quảng Nam',
  quang_tri = 'Quảng Trị',
  thua_thien_hue = 'Thừa Thiên Huế',
}

export const dayToMiddleVnBroadcaster = {
  1: [EMiddleVnBroadcaster.thua_thien_hue, EMiddleVnBroadcaster.phu_yen],
  2: [EMiddleVnBroadcaster.dac_lac, EMiddleVnBroadcaster.quang_nam],
  3: [EMiddleVnBroadcaster.da_nang, EMiddleVnBroadcaster.khanh_hoa],
  4: [
    EMiddleVnBroadcaster.binh_dinh,
    EMiddleVnBroadcaster.quang_tri,
    EMiddleVnBroadcaster.quang_binh,
  ],
  5: [EMiddleVnBroadcaster.gia_lai, EMiddleVnBroadcaster.ninh_thuan],
  6: [
    EMiddleVnBroadcaster.da_nang,
    EMiddleVnBroadcaster.quang_ngai,
    EMiddleVnBroadcaster.dac_nong,
  ],
  0: [
    EMiddleVnBroadcaster.khanh_hoa,
    EMiddleVnBroadcaster.kon_tum,
    EMiddleVnBroadcaster.thua_thien_hue,
  ],
} as const;
