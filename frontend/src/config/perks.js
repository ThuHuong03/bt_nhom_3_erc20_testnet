export const CAMPUS_PERKS = [
  {
    id: 1,
    code: "FREE_COFFEE",
    title: "Cà phê miễn phí tại căng tin",
    gccCost: "10",
    location: "Căng tin campus - Tòa A",
  },
  {
    id: 2,
    code: "CAMPUS_LUNCH",
    title: "Suất ăn trưa campus",
    gccCost: "25",
    location: "Nhà ăn sinh viên",
  },
  {
    id: 3,
    code: "WORKSHOP_PASS",
    title: "Vé workshop blockchain",
    gccCost: "30",
    location: "Phòng đổi mới - 301",
  },
  {
    id: 4,
    code: "PRINTING_CREDIT",
    title: "100 trang in miễn phí",
    gccCost: "15",
    location: "Trung tâm dịch vụ sinh viên",
  },
  {
    id: 5,
    code: "MERCH_VOUCHER",
    title: "Áo thun / quà tặng campus",
    gccCost: "40",
    location: "Cửa hàng quà lưu niệm campus",
  },
];

export function getPerkById(perkId) {
  return CAMPUS_PERKS.find((perk) => perk.id === Number(perkId));
}

export function formatVoucherCode(voucherId) {
  return `GCC-V-${String(voucherId).padStart(6, "0")}`;
}
