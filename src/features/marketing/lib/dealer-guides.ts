// Shared with the vehicle navigation. The title and excerpt checks apply only
// to structured data: a stable slug alone cannot establish the current topic.
export const DEALER_GUIDES = [
  {
    slug: "mua-xe-may-dien-vinfast-tai-van-canh-hoai-duc-ha-noi-den-dai-ly-3s-o-dau",
    headline: "Mua xe máy điện VinFast tại Vân Canh, Hoài Đức, Hà Nội: đến đại lý 3S ở đâu?",
    excerptEvidence: "VinFast Vân Canh – đại lý 3S xe máy điện",
    serviceType: "Bán xe máy điện VinFast",
  },
  {
    slug: "lai-thu-xe-may-dien-vinfast-tai-van-canh-ha-noi",
    headline: "Lái thử xe máy điện VinFast tại Vân Canh, Hà Nội",
    excerptEvidence: "Muốn thử xe điện VinFast ở Vân Canh?",
    serviceType: "Lái thử xe máy điện VinFast",
  },
  {
    slug: "bao-duong-xe-may-dien-vinfast-tai-ha-noi-khi-nao-nen-den-dai-ly-3s",
    headline: "Bảo dưỡng xe máy điện VinFast tại Hà Nội: khi nào nên đến đại lý 3S?",
    excerptEvidence: "địa chỉ hỗ trợ tại VinFast Vân Canh",
    serviceType: "Bảo dưỡng xe máy điện VinFast",
  },
] as const;

export const DEALER_GUIDE_SLUGS = DEALER_GUIDES.map(({ slug }) => slug);
