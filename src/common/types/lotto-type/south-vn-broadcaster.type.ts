export enum ESouthVnBroadcaster {
  an_giang = 'An Giang',
  binh_duong = 'Bình Dương',
  bac_lieu = 'Bạc Liêu',
  binh_phuoc = 'Bình Phước',
  ben_tre = 'Bến Tre',
  binh_thuan = 'Bình Thuận',
  ca_mau = 'Cà Mau',
  can_tho = 'Cần Thơ',
  dong_nai = 'Đồng Nai',
  dong_thap = 'Đồng Tháp',
  tp_hcm = 'TP.HCM',
  hau_giang = 'Hậu Giang',
  kien_giang = 'Kiên Giang',
  long_an = 'Long An',
  lam_dong = 'Lâm Đồng',
  soc_trang = 'Sóc Trăng',
  tien_giang = 'Tiền Giang',
  tay_ninh = 'Tây Ninh',
  tra_vinh = 'Trà Vinh',
  vinh_long = 'Vĩnh Long',
  vung_tau = 'Vũng Tàu',
}

export const dayToSouthVnBroadcaster = {
  1: [
    ESouthVnBroadcaster.tp_hcm,
    ESouthVnBroadcaster.dong_thap,
    ESouthVnBroadcaster.ca_mau,
  ],
  2: [
    ESouthVnBroadcaster.ben_tre,
    ESouthVnBroadcaster.vung_tau,
    ESouthVnBroadcaster.bac_lieu,
  ],
  3: [
    ESouthVnBroadcaster.dong_nai,
    ESouthVnBroadcaster.can_tho,
    ESouthVnBroadcaster.soc_trang,
  ],
  4: [
    ESouthVnBroadcaster.tay_ninh,
    ESouthVnBroadcaster.an_giang,
    ESouthVnBroadcaster.binh_thuan,
  ],
  5: [
    ESouthVnBroadcaster.vinh_long,
    ESouthVnBroadcaster.binh_duong,
    ESouthVnBroadcaster.tra_vinh,
  ],
  6: [
    ESouthVnBroadcaster.tp_hcm,
    ESouthVnBroadcaster.long_an,
    ESouthVnBroadcaster.binh_phuoc,
    ESouthVnBroadcaster.hau_giang,
  ],
  0: [
    ESouthVnBroadcaster.tien_giang,
    ESouthVnBroadcaster.kien_giang,
    ESouthVnBroadcaster.lam_dong,
  ],
} as const;
