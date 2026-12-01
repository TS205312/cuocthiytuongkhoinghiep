import {
  getRegionsFromUnits,
  mergeDestinationDatasets,
  type AdministrativeUnit,
  type DestinationProfile,
  type MergeReport,
} from "./destinations";

export * from "./destinations";

export type Place = {
  id: string;
  name: string;
  type: string;
  tag: string;
  description: string;
  story: string;
  address: string;
  hours: string;
  price: string;
  lat: number;
  lng: number;
  locationVerified: boolean;
  image: string;
  rating: string;
};
export const places: Place[] = [
  {
    id: "imperial-city",
    name: "Đại Nội Huế",
    type: "Di sản",
    tag: "Di sản nổi bật",
    description: "Quần thể cung điện của triều Nguyễn, nằm giữa lòng cố đô.",
    story:
      "Kinh thành Huế được xây dựng từ đầu thế kỷ XIX và là trung tâm chính trị, văn hóa của triều Nguyễn. Các lớp thành, cung điện và cổng thành lưu giữ dấu ấn kiến trúc cung đình Việt Nam.",
    address: "Phú Hậu, thành phố Huế",
    hours: "Vui lòng xác nhận nguồn chính thức trước khi ghé",
    price: "Vui lòng kiểm tra cổng vé chính thức",
    lat: 16.46972,
    lng: 107.57778,
    locationVerified: true,
    image: "/images/hue/imperial-city.jpg",
    rating: "—",
  },
  {
    id: "thien-mu",
    name: "Chùa Thiên Mụ",
    type: "Di sản",
    tag: "Di sản",
    description: "Ngôi chùa cổ bên dòng sông Hương, biểu tượng của xứ Huế.",
    story:
      "Chùa Thiên Mụ gắn với lịch sử hình thành vùng đất Thuận Hóa và là một trong những ngôi chùa nổi tiếng nhất miền Trung.",
    address: "Đồi Hà Khê, phường Kim Long, Huế",
    hours: "Vui lòng xác nhận tại cơ sở",
    price: "Chưa có thông tin giá được xác minh",
    lat: 16.453719,
    lng: 107.544581,
    locationVerified: true,
    image: "/images/hue/thien-mu.jpg",
    rating: "—",
  },
  {
    id: "dong-ba",
    name: "Chợ Đông Ba",
    type: "Ẩm thực",
    tag: "Ẩm thực & địa phương",
    description: "Khu chợ lâu đời với đặc sản, món ăn và nhịp sống bản địa.",
    story:
      "Chợ là điểm dừng chân để khám phá ẩm thực và sản vật Huế. Hãy hỏi giá trước khi mua và tôn trọng không gian sinh hoạt của người dân.",
    address: "Trần Hưng Đạo, thành phố Huế",
    hours: "Vui lòng xác nhận giờ tại chợ",
    price: "Tùy gian hàng",
    lat: 16.472622,
    lng: 107.588501,
    locationVerified: true,
    image: "/images/hue/dong-ba.jpg",
    rating: "—",
  },
  {
    id: "conical-village",
    name: "Làng nón Tây Hồ",
    type: "Làng nghề",
    tag: "Làng nghề",
    description: "Tìm hiểu nghề làm nón lá và những câu chuyện của nghệ nhân.",
    story:
      "Các hộ làm nón tại vùng Phú Hồ gìn giữ nghề thủ công qua nhiều thế hệ. Vui lòng xin phép trước khi chụp ảnh người thợ.",
    address: "Phú Hồ, huyện Phú Vang, Thừa Thiên Huế",
    hours: "Liên hệ trước khi ghé",
    price: "Thỏa thuận trải nghiệm",
    lat: 16.405,
    lng: 107.684,
    locationVerified: false,
    image:
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "bun-bo-hue",
    name: "Ẩm thực Huế quanh chợ Đông Ba",
    type: "Ẩm thực",
    tag: "Gợi ý ẩm thực",
    description: "Khám phá các món Huế tại khu vực chợ Đông Ba.",
    story:
      "Gợi ý khám phá ẩm thực theo khu vực, không phải một nhà hàng cụ thể. Hãy hỏi giá và thông tin dị ứng trực tiếp tại gian hàng.",
    address: "Khu vực chợ Đông Ba, Huế",
    hours: "Tùy gian hàng",
    price: "Tùy thực đơn",
    lat: 16.472622,
    lng: 107.588501,
    locationVerified: false,
    image:
      "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "silk-store",
    name: "Sản phẩm thủ công Huế",
    type: "Cửa hàng",
    tag: "Đang tìm đối tác xác minh",
    description:
      "Gợi ý tìm hiểu lụa, nón lá và quà thủ công tại các điểm bán đã được xác minh.",
    story:
      "Chạm Việt chưa xác minh cửa hàng bán lụa trong danh sách này. Kiểm tra người bán và xuất xứ sản phẩm trước khi mua.",
    address: "Chưa có cửa hàng xác minh",
    hours: "Chưa có thông tin",
    price: "Theo người bán",
    lat: 16.466,
    lng: 107.585,
    locationVerified: false,
    image:
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "ho-hoan-kiem",
    name: "Hồ Hoàn Kiếm",
    type: "Di sản",
    tag: "Di sản nổi bật",
    description: "Hồ nước và đền Ngọc Sơn giữa trung tâm Hà Nội.",
    story:
      "Hồ Hoàn Kiếm gắn với truyền thuyết vua Lê Thái Tổ trả gươm cho Rùa Vàng, là biểu tượng văn hóa của thủ đô.",
    address: "Đinh Tiên Hoàng, Hoàn Kiếm, Hà Nội",
    hours: "Vui lòng xác nhận nguồn chính thức trước khi ghé",
    price: "Miễn phí tham quan khu vực hồ",
    lat: 21.0285,
    lng: 105.8542,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "van-mieu",
    name: "Văn Miếu – Quốc Tử Giám",
    type: "Di sản",
    tag: "Di sản",
    description: "Trường đại học đầu tiên của Việt Nam, biểu tượng hiếu học.",
    story:
      "Văn Miếu được xây từ năm 1070, thờ Khổng Tử và các bậc hiền triết, lưu giữ 82 bia tiến sĩ.",
    address: "Quốc Tử Giám, Đống Đa, Hà Nội",
    hours: "Vui lòng kiểm tra giờ mở cửa chính thức",
    price: "Vui lòng kiểm tra cổng vé chính thức",
    lat: 21.0276,
    lng: 105.8342,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "ben-thanh",
    name: "Chợ Bến Thành",
    type: "Ẩm thực",
    tag: "Ẩm thực & địa phương",
    description: "Khu chợ biểu tượng của TP.HCM với ẩm thực và quà lưu niệm.",
    story:
      "Chợ Bến Thành là điểm đến quen thuộc để thưởng thức món ăn Sài Gòn và mua đặc sản. Hãy hỏi giá trước khi mua.",
    address: "Lê Lợi, Bến Thành, Quận 1, TP.HCM",
    hours: "Vui lòng xác nhận giờ tại chợ",
    price: "Tùy gian hàng",
    lat: 10.7723,
    lng: 106.6981,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "nha-tho-duc-ba",
    name: "Nhà thờ Đức Bà",
    type: "Di sản",
    tag: "Di sản",
    description: "Công trình kiến trúc Gothic cổ kính giữa lòng Sài Gòn.",
    story:
      "Nhà thờ Đức Bà TP.HCM hoàn thành năm 1880, là một trong những công trình Pháp thuộc nổi tiếng nhất thành phố.",
    address: "Công xã Paris, Bến Thành, Quận 1, TP.HCM",
    hours: "Vui lòng xác nhận giờ tại cơ sở",
    price: "Chưa có thông tin giá được xác minh",
    lat: 10.7797,
    lng: 106.699,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "pho-co-hoi-an",
    name: "Phố cổ Hội An",
    type: "Di sản",
    tag: "Di sản nổi bật",
    description: "Đô thị cổ với nhà vàng, đèn lồng và không gian đi bộ.",
    story:
      "Hội An là thương cảng cổ được UNESCO công nhận Di sản Văn hóa Thế giới, nổi tiếng với kiến trúc và đèn lồng.",
    address: "Phường Minh An, Hội An, Quảng Nam",
    hours: "Vui lòng xác nhận nguồn chính thức trước khi ghé",
    price: "Vui lòng kiểm tra vé tham quan chính thức",
    lat: 15.8801,
    lng: 108.338,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "ba-na-hills",
    name: "Bà Nà Hills",
    type: "Di sản",
    tag: "Điểm đến",
    description: "Khu du lịch cáp treo và cầu Vàng nổi tiếng trên núi.",
    story:
      "Bà Nà Hills nằm cách Đà Nẵng khoảng 25km, nổi bật với cầu Vàng và không khí mát mẻ quanh năm.",
    address: "Hòa Ninh, Đà Nẵng",
    hours: "Vui lòng kiểm tra giờ cáp treo chính thức",
    price: "Vui lòng kiểm tra giá vé chính thức",
    lat: 15.98,
    lng: 108,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "ngu-hanh-son",
    name: "Ngũ Hành Sơn",
    type: "Di sản",
    tag: "Di sản",
    description: "Quần thể núi đá vôi với hang động và chùa chiền.",
    story:
      "Ngũ Hành Sơn gồm năm ngọn núi mang tên Kim, Mộc, Thủy, Hỏa, Thổ, nổi tiếng với hang động và chùa cổ.",
    address: "Ngũ Hành Sơn, Đà Nẵng",
    hours: "Vui lòng xác nhận giờ tại cơ sở",
    price: "Vui lòng kiểm tra giá vé chính thức",
    lat: 15.9928,
    lng: 108.256,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "vinh-ha-long",
    name: "Vịnh Hạ Long",
    type: "Di sản",
    tag: "Di sản nổi bật",
    description: "Vịnh biển với hàng nghìn đảo đá vôi kỳ vĩ.",
    story:
      "Vịnh Hạ Long là Di sản Thiên nhiên Thế giới, nổi tiếng với cảnh quan đảo đá và nước biển trong xanh.",
    address: "Thành phố Hạ Long, Quảng Ninh",
    hours: "Vui lòng xác nhận nguồn chính thức trước khi ghé",
    price: "Tùy tuyến tham quan",
    lat: 20.9101,
    lng: 107.1839,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "sa-pa",
    name: "Sa Pa",
    type: "Di sản",
    tag: "Điểm đến",
    description: "Thị trấn vùng cao với ruộng bậc thang và Fansipan.",
    story:
      "Sa Pa nổi tiếng với khí hậu mát mẻ, ruộng bậc thang và đỉnh Fansipan – nóc nhà Đông Dương.",
    address: "Sa Pa, Lào Cai",
    hours: "Vui lòng xác nhận nguồn chính thức trước khi ghé",
    price: "Tùy hoạt động",
    lat: 22.3364,
    lng: 103.8438,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "cho-noi-cai-rang",
    name: "Chợ nổi Cái Răng",
    type: "Ẩm thực",
    tag: "Ẩm thực & địa phương",
    description: "Chợ nổi trên sông với trái cây và bữa sáng trên ghe.",
    story:
      "Chợ nổi Cái Răng là nét văn hóa đặc trưng miền Tây, họp sớm trên sông với đủ loại trái cây và món ăn.",
    address: "Sông Cái Răng, Cần Thơ",
    hours: "Họp sớm, vui lòng xác nhận giờ",
    price: "Tùy dịch vụ",
    lat: 10.03,
    lng: 105.78,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "da-lat",
    name: "Đà Lạt",
    type: "Di sản",
    tag: "Điểm đến",
    description: "Thành phố ngàn hoa với khí hậu mát mẻ và hồ Xuân Hương.",
    story:
      "Đà Lạt nổi tiếng với khí hậu ôn hòa, rừng thông, hồ và các vườn hoa, là điểm nghỉ dưỡng quen thuộc.",
    address: "Thành phố Đà Lạt, Lâm Đồng",
    hours: "Vui lòng xác nhận nguồn chính thức trước khi ghé",
    price: "Tùy điểm tham quan",
    lat: 11.9404,
    lng: 108.4583,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "phu-quoc",
    name: "Phú Quốc",
    type: "Di sản",
    tag: "Điểm đến",
    description: "Đảo ngọc với bãi biển dài và thiên nhiên nhiệt đới.",
    story:
      "Phú Quốc là hòn đảo lớn nhất Việt Nam, nổi tiếng với bãi biển, nước mắm và các khu nghỉ dưỡng.",
    address: "Thành phố Phú Quốc, Kiên Giang",
    hours: "Vui lòng xác nhận nguồn chính thức trước khi ghé",
    price: "Tùy hoạt động",
    lat: 10.227,
    lng: 103.959,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "co-do-hoa-lu",
    name: "Cố đô Hoa Lư",
    type: "Di sản",
    tag: "Di sản",
    description: "Kinh đô đầu tiên của nhà nước Đại Cồ Việt.",
    story:
      "Hoa Lư là kinh đô của triều Đinh và Tiền Lê thế kỷ X, nổi tiếng với cảnh quan núi non và di tích cổ.",
    address: "Trường Yên, Hoa Lư, Ninh Bình",
    hours: "Vui lòng kiểm tra giờ mở cửa chính thức",
    price: "Vui lòng kiểm tra cổng vé chính thức",
    lat: 20.29,
    lng: 105.89,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
  {
    id: "phong-nha",
    name: "Phong Nha – Kẻ Bàng",
    type: "Di sản",
    tag: "Di sản nổi bật",
    description: "Hệ thống hang động và núi đá vôi kỳ vĩ miền Trung.",
    story:
      "Phong Nha – Kẻ Bàng là Di sản Thiên nhiên Thế giới với hang Sơn Đoòng và nhiều hang động lớn.",
    address: "Bố Trạch, Quảng Bình",
    hours: "Vui lòng xác nhận nguồn chính thức trước khi ghé",
    price: "Tùy tuyến tham quan",
    lat: 17.61,
    lng: 106.42,
    locationVerified: true,
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1000&q=85",
    rating: "—",
  },
];
export type Product = {
  id: string;
  name: string;
  store: string;
  price: number;
  origin: string;
  description: string;
  image: string;
  stock: number | null;
  category: string;
  categorySlug?: string;
};
export const products: Product[] = [
  {
    id: "ao-dai",
    name: "Áo dài lụa thủ công",
    store: "Đối tác chờ xác minh",
    price: 650000,
    origin: "Huế, Việt Nam · nguồn gốc chưa xác minh",
    description:
      "Sản phẩm minh họa, chưa có người bán xác minh. Không thể đặt mua.",
    image:
      "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=900&q=85",
    stock: null,
    category: "Thời trang",
  },
  {
    id: "non-la",
    name: "Nón lá thủ công",
    store: "Đối tác chờ xác minh",
    price: 120000,
    origin: "Phú Hồ, Huế · nguồn gốc chưa xác minh",
    description:
      "Sản phẩm minh họa, chưa có người bán xác minh. Không thể đặt mua.",
    image:
      "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=85",
    stock: null,
    category: "Thủ công",
  },
  {
    id: "tea",
    name: "Trà thảo mộc",
    store: "Đối tác chờ xác minh",
    price: 95000,
    origin: "Chưa xác minh",
    description:
      "Sản phẩm minh họa, chưa có người bán xác minh. Không thể đặt mua.",
    image:
      "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85",
    stock: null,
    category: "Đặc sản",
  },
  {
    id: "fan",
    name: "Quạt giấy họa tiết Huế",
    store: "Đối tác chờ xác minh",
    price: 80000,
    origin: "Huế, Việt Nam · nguồn gốc chưa xác minh",
    description:
      "Sản phẩm minh họa, chưa có người bán xác minh. Không thể đặt mua.",
    image:
      "https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=900&q=85",
    stock: null,
    category: "Thủ công",
  },
];
export type EventStatus = "upcoming" | "ongoing" | "ended";
export type EventItem = {
  id: string;
  name: string;
  venue: string;
  address: string;
  start: string;
  end: string;
  description: string;
  image: string;
  verified: boolean;
};
export const events: EventItem[] = [
  {
    id: "ao-dai-festival",
    name: "Lễ hội Áo dài Huế",
    venue: "Hoàng thành Huế",
    address: "Kinh thành Huế, phường Phú Thuận, Huế",
    start: "07-20",
    end: "07-27",
    description:
      "Các hoạt động trình diễn áo dài, di sản và nghi lễ truyền thống diễn ra trong khuôn khổ Festival Huế. Ngày cụ thể có thể thay đổi theo năm.",
    image: "/images/hue/ao-dai.jpg",
    verified: false,
  },
  {
    id: "thien-mu-festival",
    name: "Lễ hội chùa Thiên Mụ",
    venue: "Chùa Thiên Mụ",
    address: "Đồi Hà Khê, phường Kim Long, Huế",
    start: "07-15",
    end: "07-16",
    description:
      "Lễ Vía Phật tổ chùa Thiên Mụ (15/7 âm lịch) với lễ rước Phật, trai đàn và các nghi thức truyền thống bên dòng sông Hương.",
    image: "/images/hue/thien-mu.jpg",
    verified: false,
  },
  {
    id: "cau-ngu",
    name: "Lễ hội Cầu Ngư",
    venue: "Vùng biển Thuận An",
    address: "Thị xã Hương Thủy, Huế",
    start: "01-12",
    end: "01-14",
    description:
      "Lễ hội của ngư dân ven biển cầu mong mùa đánh bắt bình an, theo lịch âm (tháng 1 âm lịch).",
    image: "/images/hue/cau-ngu.jpg",
    verified: false,
  },
  {
    id: "trung-thu",
    name: "Tết Trung Thu Huế",
    venue: "Phố đi bộ Nguyễn Đình Chiểu",
    address: "Đường Nguyễn Đình Chiểu, TP. Huế",
    start: "09-25",
    end: "09-27",
    description:
      "Rước đèn, múa lân và các hoạt động đón Tết Đoàn Viên. Ngày tổ chức theo lịch âm (15/8 âm lịch).",
    image: "/images/hue/trung-thu.jpg",
    verified: false,
  },
];

export function eventRange(
  e: EventItem,
  now: Date = new Date(),
): { start: Date; end: Date } {
  const year = now.getFullYear();
  const [sm, sd] = e.start.split("-").map(Number);
  const [em, ed] = e.end.split("-").map(Number);
  const start = new Date(year, sm - 1, sd, 0, 0, 0, 0);
  let end = new Date(year, em - 1, ed, 23, 59, 59, 999);
  if (end < start) end = new Date(year + 1, em - 1, ed, 23, 59, 59, 999);
  return { start, end };
}

export function eventStatus(e: EventItem, now: Date = new Date()): EventStatus {
  const { start, end } = eventRange(e, now);
  if (now < start) return "upcoming";
  if (now > end) {
    const next = eventRange(
      e,
      new Date(now.getFullYear() + 1, now.getMonth(), 1),
    );
    return now < next.start ? "upcoming" : "ended";
  }
  return "ongoing";
}

export function eventWhen(e: EventItem, now: Date = new Date()): string {
  const { start, end } = eventRange(e, now);
  const f = (d: Date) =>
    `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  return start.getMonth() === end.getMonth() &&
    start.getFullYear() === end.getFullYear()
    ? `${f(start)}–${end.getDate()}/${end.getMonth() + 1}`
    : `${f(start)} – ${f(end)}`;
}
export const categories = [
  { id: "Di sản", icon: "🏯", note: "Lịch sử & kiến trúc" },
  { id: "Ẩm thực", icon: "🍜", note: "Hương vị địa phương" },
  { id: "Làng nghề", icon: "🪭", note: "Gặp gỡ nghệ nhân" },
  { id: "Lễ hội", icon: "🏮", note: "Văn hóa truyền thống" },
  { id: "Cửa hàng", icon: "🏪", note: "Đặc sản & thủ công" },
  { id: "Triển lãm", icon: "🖼️", note: "Sự kiện quanh bạn" },
];
export const formatVnd = (n: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(n);

const mergedDestinations = mergeDestinationDatasets(places);
export const administrativeUnits: AdministrativeUnit[] =
  mergedDestinations.administrativeUnits;
export const destinationProfiles: DestinationProfile[] =
  mergedDestinations.profiles;
export const destinationMergeReport: MergeReport = mergedDestinations.report;
export const regions: string[] = getRegionsFromUnits(administrativeUnits);
