/**
 * Mock specs PDP — chưa migration DB.
 * @see docs/vinfast-ebike-pdp/17-specs-db-pending.md
 */

export type PdpSpecRowMock = {
  id: string;
  label: string;
  value: string;
  sortOrder: number;
};

export type PdpSpecGroupMock = {
  id: string;
  title: string;
  sortOrder: number;
  rows: PdpSpecRowMock[];
};

export type PdpSpecsPreset = {
  sectionTitle: string;
  subtitle: string;
  groups: PdpSpecGroupMock[];
  notes: string[];
};

export const AMIO_S_PDP_SPECS: PdpSpecsPreset = {
  sectionTitle: "Thông số sản phẩm",
  subtitle: "Thông số kỹ thuật chi tiết VinFast Amio S",
  groups: [
    {
      id: "khung-vo",
      title: "Khung vỏ & Hệ thống",
      sortOrder: 1,
      rows: [
        {
          id: "mau-sac",
          sortOrder: 1,
          label: "Màu sắc",
          value:
            "Đỏ Tươi; Trắng Ngọc Trai; Xám Xi Măng; Đen Bóng; Xanh Ngọc",
        },
        {
          id: "truc-banh",
          sortOrder: 2,
          label: "Khoảng cách trục bánh Trước-Sau",
          value: "1230 mm",
        },
        {
          id: "the-tich-cop",
          sortOrder: 3,
          label: "Thể tích cốp",
          value: "12L",
        },
        {
          id: "kich-thuoc",
          sortOrder: 4,
          label: "Dài x Rộng x Cao (mm)",
          value: "1715 x 690 x 1050 mm",
        },
        {
          id: "gam-cao",
          sortOrder: 5,
          label: "Khoảng sáng gầm",
          value: "123 mm",
        },
        {
          id: "yen-cao",
          sortOrder: 6,
          label: "Chiều cao yên",
          value: "750 mm",
        },
        {
          id: "lop",
          sortOrder: 7,
          label: "Kích thước lốp Trước - Sau",
          value: "10 x 3.0",
        },
        {
          id: "giam-xoc",
          sortOrder: 8,
          label: "Giảm xóc trước và sau",
          value:
            "Ống lồng-giảm chấn thủy lực; Giảm xóc đôi - giảm chấn thủy lực",
        },
        {
          id: "khoa-xe",
          sortOrder: 9,
          label: "Khóa xe",
          value: "Khóa cơ",
        },
      ],
    },
    {
      id: "pin",
      title: "Pin",
      sortOrder: 2,
      rows: [
        {
          id: "dung-luong",
          sortOrder: 1,
          label: "Dung lượng pin",
          value: "1,024 kWh",
        },
        { id: "loai-pin", sortOrder: 2, label: "Loại pin", value: "LFP" },
        {
          id: "trong-luong",
          sortOrder: 3,
          label: "Trọng lượng pin",
          value: "10 +/-1 kg",
        },
        {
          id: "thoi-gian-sac",
          sortOrder: 4,
          label: "Thời gian sạc tiêu chuẩn",
          value: "Khoảng 6h (từ 0% đến 100%)",
        },
        {
          id: "quang-duong",
          sortOrder: 5,
          label: "Quãng đường đi được 1 lần sạc",
          value: "Khoảng 65 km",
        },
      ],
    },
    {
      id: "dong-co",
      title: "Động cơ & Vận hành",
      sortOrder: 3,
      rows: [
        {
          id: "cong-suat-dinh",
          sortOrder: 1,
          label: "Công suất danh định",
          value: "~240 W",
        },
        {
          id: "cong-suat-max",
          sortOrder: 2,
          label: "Công suất tối đa",
          value: "~800 W",
        },
        {
          id: "loai-dong-co",
          sortOrder: 3,
          label: "Loại động cơ",
          value: "Inhub",
        },
        {
          id: "toc-do-max",
          sortOrder: 4,
          label: "Tốc độ tối đa (1 người 65 kg)",
          value: "25 km/h (chế độ Sport)",
        },
        {
          id: "gia-toc",
          sortOrder: 5,
          label: "Gia tốc tăng tốc 0 - 25 km/h",
          value: "14s",
        },
      ],
    },
  ],
  notes: [
    "Hình ảnh xe mang tính minh họa. Phiên bản thực tế có thể có một số điểm khác biệt.",
    "Quãng đường đi được 1 lần sạc (Theo điều kiện tiêu chuẩn 30 km/h, 1 người nặng 65kg). Quãng đường di chuyển thực tế có thể khác biệt so với kết quả kiểm định, phụ thuộc vào tốc độ lái xe, nhiệt độ, địa hình, thói quen sử dụng của người lái, chế độ lái được cài đặt, số lượng hành khách/tải trọng trên xe và các điều kiện giao thông khác.",
    "Thông tin sản phẩm có thể thay đổi mà không báo trước. Vui lòng liên hệ hotline 1900 23 23 89 để biết thêm chi tiết.",
  ],
};

const BY_SLUG: Record<string, PdpSpecsPreset> = {
  "amio-s": AMIO_S_PDP_SPECS,
};

export function resolvePdpSpecsPreset(slug: string): PdpSpecsPreset | null {
  return BY_SLUG[slug] ?? null;
}

export function sortPdpSpecGroups(preset: PdpSpecsPreset): PdpSpecGroupMock[] {
  return [...preset.groups]
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((group) => ({
      ...group,
      rows: [...group.rows].sort((a, b) => a.sortOrder - b.sortOrder),
    }));
}