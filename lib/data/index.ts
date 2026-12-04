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
  image_attribution?: Omit<import("./destinations").ImageAttribution, "url">;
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
    image: "",
    image_attribution: undefined,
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
    image: "",
    image_attribution: undefined,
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
    image: "",
    image_attribution: undefined,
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
    image: "/images/destinations/legacy-ho-hoan-kiem.jpg",
    image_attribution: {"copyright":"\"Hoan Kiem Lake - Hanoi\" by MichaelTyler is licensed under CC BY-SA 2.0. To view a copy of this license, visit https://creativecommons.org/licenses/by-sa/2.0/.","source":"https://www.flickr.com/photos/81402356@N00/16790918651","author":"MichaelTyler","license_name":"CC BY-SA 2.0","license_url":"https://creativecommons.org/licenses/by-sa/2.0/","image_role":"cover","alt_text":"Hoan Kiem Lake Hanoi, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/vn-01-d02.jpg",
    image_attribution: {"copyright":"Daderot (CC0)","source":"https://commons.wikimedia.org/wiki/File:Main_gate_-_Temple_of_Literature,_Hanoi_-_DSC04519.JPG","author":"Daderot","license_name":"CC0","license_url":"http://creativecommons.org/publicdomain/zero/1.0/deed.en","image_role":"cover","alt_text":"Văn Miếu – Quốc Tử Giám, Hà Nội, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/legacy-ben-thanh.jpg",
    image_attribution: {"copyright":"\"File:Produce in Ben Thanh Market - Ho Chi Minh City, Vietnam - DSC01093.JPG\" by Daderot is marked with CC0 1.0. To view the terms, visit https://creativecommons.org/publicdomain/zero/1.0/deed.en.","source":"https://commons.wikimedia.org/w/index.php?curid=39359498","author":"Daderot","license_name":"CC0","license_url":"https://creativecommons.org/publicdomain/zero/1.0/deed.en","image_role":"cover","alt_text":"Ben Thanh Market Ho Chi Minh City, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/legacy-nha-tho-duc-ba.jpg",
    image_attribution: {"copyright":"\"Inside Notre Dame Cathedral, Ho Chi Minh City, Vietnam (3371553898)\" by Dennis Jarvis from Halifax, Canada is licensed under CC BY-SA 2.0. To view a copy of this license, visit https://creativecommons.org/licenses/by-sa/2.0/.","source":"https://commons.wikimedia.org/w/index.php?curid=66993994","author":"Dennis Jarvis from Halifax, Canada","license_name":"CC BY-SA 2.0","license_url":"https://creativecommons.org/licenses/by-sa/2.0/","image_role":"cover","alt_text":"Notre Dame Cathedral Ho Chi Minh City, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/vn-04-d01.jpg",
    image_attribution: {"copyright":"© Steffen Schmitz ( Carschten ) / Wikimedia Commons / CC BY-SA 4.0","source":"https://commons.wikimedia.org/wiki/File:H%E1%BB%99i_An,_Ancient_Town,_2020-01_CN-01.jpg","author":"Steffen Schmitz ( more photos )","license_name":"CC BY-SA 4.0","license_url":"https://creativecommons.org/licenses/by-sa/4.0","image_role":"cover","alt_text":"Phố cổ Hội An, Đà Nẵng, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/legacy-ba-na-hills.jpg",
    image_attribution: {"copyright":"\"The Golden Bridge, Ba Na Hills, Vietnam\" by . Ray in Manila is licensed under CC BY 2.0. To view a copy of this license, visit https://creativecommons.org/licenses/by/2.0/.","source":"https://commons.wikimedia.org/w/index.php?curid=174365608","author":". Ray in Manila","license_name":"CC BY 2.0","license_url":"https://creativecommons.org/licenses/by/2.0/","image_role":"cover","alt_text":"Ba Na Hills Golden Bridge, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/vn-04-d03.jpg",
    image_attribution: {"copyright":"Muralikrishna m (CC BY-SA 4.0)","source":"https://commons.wikimedia.org/wiki/File:Marble_Mountains_-_Ngu_Hanh_Son_District_-_South_of_Da_Nang_City_-_Vietnam_(1).jpg","author":"Muralikrishna m","license_name":"CC BY-SA 4.0","license_url":"https://creativecommons.org/licenses/by-sa/4.0","image_role":"cover","alt_text":"Danh thắng Ngũ Hành Sơn, Đà Nẵng, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/vn-08-d01.jpg",
    image_attribution: {"copyright":"Syced (CC0)","source":"https://commons.wikimedia.org/wiki/File:Ha_Long_bay_tourism.jpg","author":"Syced","license_name":"CC0","license_url":"http://creativecommons.org/publicdomain/zero/1.0/deed.en","image_role":"cover","alt_text":"Vịnh Hạ Long, Quảng Ninh, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/vn-19-d01.jpg",
    image_attribution: {"copyright":"Jakub Hałun (CC BY 4.0)","source":"https://commons.wikimedia.org/wiki/File:Road_and_paddy_fields_in_Sa_Pa,_Vietnam,_20240126_1202_3586.jpg","author":"Jakub Hałun","license_name":"CC BY 4.0","license_url":"https://creativecommons.org/licenses/by/4.0","image_role":"cover","alt_text":"Sa Pa, Lào Cai, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/vn-06-d01.jpg",
    image_attribution: {"copyright":"Jean-Marc Astesana from Voisins le Bretonneux, France (CC BY-SA 2.0)","source":"https://commons.wikimedia.org/wiki/File:Cai_Rang_floating_market_(15886375226).jpg","author":"Jean-Marc Astesana from Voisins le Bretonneux, France","license_name":"CC BY-SA 2.0","license_url":"https://creativecommons.org/licenses/by-sa/2.0","image_role":"cover","alt_text":"Chợ nổi Cái Răng, Cần Thơ, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/vn-28-d01.jpg",
    image_attribution: {"copyright":"\"Dalat market, Vietnam\" by Roy Kim is licensed under CC BY 2.0. To view a copy of this license, visit https://creativecommons.org/licenses/by/2.0/.","source":"https://commons.wikimedia.org/w/index.php?curid=5831102","author":"Roy Kim","license_name":"CC BY 2.0","license_url":"https://creativecommons.org/licenses/by/2.0/","image_role":"cover","alt_text":"Đà Lạt, Lâm Đồng, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/vn-34-d01.jpg",
    image_attribution: {"copyright":"Quangpraha (CC0)","source":"https://commons.wikimedia.org/wiki/File:Phu_Quoc_Island_02.jpg","author":"Quangpraha","license_name":"CC0","license_url":"http://creativecommons.org/publicdomain/zero/1.0/deed.en","image_role":"cover","alt_text":"Đảo Phú Quốc, An Giang, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/legacy-co-do-hoa-lu.jpg",
    image_attribution: {"copyright":"\"Main Gate, Hoa Lu\" by Rod Waddington is licensed under CC BY-SA 2.0. To view a copy of this license, visit https://creativecommons.org/licenses/by-sa/2.0/.","source":"https://www.flickr.com/photos/64607715@N05/49331567697","author":"Rod Waddington","license_name":"CC BY-SA 2.0","license_url":"https://creativecommons.org/licenses/by-sa/2.0/","image_role":"cover","alt_text":"Hoa Lu Ancient Capital Ninh Binh, Việt Nam","accessed_at":"2026-12-03"},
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
    image: "/images/destinations/vn-24-d01.jpg",
    image_attribution: {"copyright":"[Tycho] talk , http://shansov.net (CC BY-SA 3.0)","source":"https://commons.wikimedia.org/wiki/File:Phong_Nha-Ke_Bang_cave3.jpg","author":"[Tycho] talk , http://shansov.net","license_name":"CC BY-SA 3.0","license_url":"https://creativecommons.org/licenses/by-sa/3.0","image_role":"cover","alt_text":"Phong Nha – Kẻ Bàng, Quảng Trị, Việt Nam","accessed_at":"2026-12-03"},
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
  province_id: string;
  name: string;
  venue: string;
  address: string;
  start: string;
  end: string;
  description: string;
  image: string;
  verified: boolean;
  schedule_status: "confirmed" | "planned";
  source_name: string;
  source_url: string;
};
export const events: EventItem[] = [
  {
    "id": "hue-asean-photo-exhibition-2026",
    "province_id": "vn-03",
    "name": "Triển lãm ảnh văn hóa nghệ thuật các nước ASEAN",
    "venue": "Phố đi bộ Nguyễn Đình Chiểu, thành phố Huế",
    "address": "Thành phố Huế",
    "start": "2026-12-11",
    "end": "2026-12-25",
    "description": "Kế hoạch của UBND thành phố nêu thời gian dự kiến từ ngày 11 đến 25/12/2026.",
    "image": "",
    "verified": true,
    "schedule_status": "planned",
    "source_name": "Sở Văn hóa, Thể thao và Du lịch thành phố Huế",
    "source_url": "https://svhttdl.hue.gov.vn/tin-tuc-su-kien/ke-hoach-to-chuc-trien-lam-anh-van-hoa-nghe-thuat-cac-nuoc-asean-tai-thanh-pho-hue-nam-2026.html"
  },
  {
    "id": "hue-countdown-2027",
    "province_id": "vn-03",
    "name": "Countdown – Chào năm mới 2027",
    "venue": "Thành phố Huế",
    "address": "Thành phố Huế",
    "start": "2026-12-31",
    "end": "2026-12-31",
    "description": "Có trong kế hoạch Festival Huế 2026 của UBND thành phố; địa điểm và giờ cụ thể cần xem thông báo mới.",
    "image": "",
    "verified": true,
    "schedule_status": "planned",
    "source_name": "Kế hoạch Festival Huế 2026 – UBND thành phố Huế",
    "source_url": "https://hue.gov.vn/Portals/0/Uploads/VBPL/Nam2026/Thang1/00.00.H57-500-KH-UBND-2025-PL2_signed.pdf#page=1"
  },
  {
    "id": "hue-cuu-dinh-exhibition-2026",
    "province_id": "vn-03",
    "name": "Triển lãm Cửu Đỉnh triều Nguyễn – Trải nghiệm di sản bằng công nghệ số",
    "venue": "Lầu Tàng Thơ, 344 Đinh Tiên Hoàng, thành phố Huế",
    "address": "Thành phố Huế",
    "start": "2026-04-22",
    "end": "2026-12-30",
    "description": "Lịch sự kiện của cổng thông tin địa phương ghi triển lãm diễn ra đến ngày 30/12/2026.",
    "image": "",
    "verified": true,
    "schedule_status": "confirmed",
    "source_name": "Lịch sự kiện – Cổng thông tin điện tử phường Phong Dinh, Huế",
    "source_url": "https://phongdinh.hue.gov.vn/Trang-chu/Su-kien/Chi-tiet-su-kien"
  },
  {
    "id": "hue-badminton-2026",
    "province_id": "vn-03",
    "name": "Giải Cầu lông quốc tế FELET Vietnam International Series 2026",
    "venue": "Nhà thi đấu Quảng trường Văn hóa, Thể thao thành phố Huế",
    "address": "Thành phố Huế",
    "start": "2026-12-01",
    "end": "2026-12-06",
    "description": "Lịch sự kiện chính thức của thành phố ghi giải đấu diễn ra từ ngày 1 đến 6/12/2026.",
    "image": "",
    "verified": true,
    "schedule_status": "confirmed",
    "source_name": "Lịch sự kiện – Cổng thông tin điện tử phường Phong Dinh, Huế",
    "source_url": "https://phongdinh.hue.gov.vn/Trang-chu/Su-kien/Chi-tiet-su-kien"
  },
  {
    "id": "danang-christmas-market-2026",
    "province_id": "vn-04",
    "name": "Da Nang Christmas Market 2026",
    "venue": "Ariyana Convention Centre, 107 Võ Nguyên Giáp, Đà Nẵng",
    "address": "Đà Nẵng",
    "start": "2026-12-04",
    "end": "2026-12-06",
    "description": "Lịch sự kiện du lịch chính thức của Đà Nẵng đăng ngày tổ chức 4–6/12/2026.",
    "image": "",
    "verified": true,
    "schedule_status": "confirmed",
    "source_name": "Da Nang 2026 Official Events & Festivals Calendar",
    "source_url": "https://danangfantasticity.com/en/danang-2026-the-official-events-festivals-calendar"
  },
  {
    "id": "hoi-an-cultural-heritage-day-2026",
    "province_id": "vn-04",
    "name": "Hoạt động kỷ niệm Ngày Di sản Văn hóa Việt Nam tại Hội An",
    "venue": "Khu phố cổ Hội An",
    "address": "Hội An, Đà Nẵng",
    "start": "2026-11-23",
    "end": "2026-12-07",
    "description": "Chuỗi triển lãm, trình diễn và hoạt động văn hóa theo lịch sự kiện du lịch chính thức của Đà Nẵng.",
    "image": "",
    "verified": true,
    "schedule_status": "confirmed",
    "source_name": "Da Nang 2026 Official Events & Festivals Calendar",
    "source_url": "https://danangfantasticity.com/en/danang-2026-the-official-events-festivals-calendar"
  },
  {
    "id": "dalat-flower-festival-2026",
    "province_id": "vn-28",
    "name": "Lễ hội Hoa Đà Lạt lần thứ 11 năm 2026",
    "venue": "Đà Lạt và các khu vực lân cận, Lâm Đồng",
    "address": "Lâm Đồng",
    "start": "2026-12-01",
    "end": "2026-12-31",
    "description": "Trang Du lịch Việt Nam của Cục Du lịch Quốc gia Việt Nam đăng lịch từ ngày 1 đến 31/12/2026.",
    "image": "",
    "verified": true,
    "schedule_status": "confirmed",
    "source_name": "Cục Du lịch Quốc gia Việt Nam – Vietnam Tourism",
    "source_url": "https://vietnam.travel/things-to-do/festival-event/11th-da-lat-flower-festival-2026/"
  }
];

export function eventRange(e: EventItem, _now?: Date): { start: Date; end: Date } {
  const parseBoundary = (value: string, endOfDay: boolean) =>
    new Date(/[T ]/.test(value) ? value : `${value}T${endOfDay ? "23:59:59.999" : "00:00:00"}`);
  return {
    start: parseBoundary(e.start, false),
    end: parseBoundary(e.end, true),
  };
}

export function eventStatus(e: EventItem, now: Date = new Date()): EventStatus {
  const { start, end } = eventRange(e);
  if (now < start) return "upcoming";
  if (now > end) return "ended";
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
