export enum ENorthVnBroadcaster {
  ha_noi = 'Hà Nội',
  quang_ninh = 'Quảng Ninh',
  bac_ninh = 'Bắc Ninh',
  hai_phong = 'Hải Phòng',
  nam_dinh = 'Nam Định',
  thai_binh = 'Thái Bình',
}

export const dayToNorthVnBroadcaster = {
  1: [ENorthVnBroadcaster.ha_noi],
  2: [ENorthVnBroadcaster.quang_ninh],
  3: [ENorthVnBroadcaster.bac_ninh],
  4: [ENorthVnBroadcaster.ha_noi],
  5: [ENorthVnBroadcaster.hai_phong],
  6: [ENorthVnBroadcaster.nam_dinh],
  0: [ENorthVnBroadcaster.thai_binh],
} as const;
