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
export type EventItem = {
  id: string;
  name: string;
  venue: string;
  date: string;
  description: string;
  image: string;
  status: "upcoming" | "ongoing" | "ended";
  verified: boolean;
};
export const events: EventItem[] = [
  {
    id: "ao-dai-festival",
    name: "Lễ hội Áo dài Huế",
    venue: "Hoàng thành Huế",
    date: "Lịch đang cập nhật",
    description:
      "Nội dung sự kiện minh họa. Ngày tổ chức và đơn vị phụ trách chưa được xác minh.",
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=900&q=85",
    status: "upcoming",
    verified: false,
  },
  {
    id: "vietnam-fair",
    name: "Hội chợ Đặc sản Việt Nam",
    venue: "Địa điểm chưa xác minh",
    date: "Lịch đang cập nhật",
    description:
      "Nội dung sự kiện minh họa. Thời gian, địa điểm và đơn vị phụ trách chưa được xác minh.",
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=900&q=85",
    status: "upcoming",
    verified: false,
  },
];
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
