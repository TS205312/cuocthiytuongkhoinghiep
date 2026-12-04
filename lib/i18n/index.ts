export type Locale = "vi" | "en" | "ko" | "ja" | "zh";
export const languageNames: Record<Locale, string> = {
  vi: "Tiếng Việt",
  en: "English",
  ko: "한국어",
  ja: "日本語",
  zh: "简体中文",
};
export const languageFlags: Record<Locale, string> = {
  vi: "🇻🇳",
  en: "🇬🇧",
  ko: "🇰🇷",
  ja: "🇯🇵",
  zh: "🇨🇳",
};
export const detectedLocale = (): Locale => {
  if (typeof navigator === "undefined") return "vi";
  const l = navigator.language.toLowerCase();
  return l.startsWith("ko")
    ? "ko"
    : l.startsWith("ja")
      ? "ja"
      : l.startsWith("zh")
        ? "zh"
        : l.startsWith("en")
          ? "en"
          : "vi";
};
const words: Record<Locale, Record<string, string>> = {
  vi: {
    home: "Trang chủ",
    explore: "Khám phá",
    map: "Bản đồ",
    events: "Sự kiện",
    account: "Tài khoản",
    market: "Cửa hàng",
    search: "Tìm di sản, món ăn, sản phẩm...",
    discover: "Khám phá Việt Nam",
    discoverSub:
      "Di sản sống, văn hóa địa phương và những câu chuyện đáng nhớ.",
    categories: "Khám phá theo chủ đề",
    nearby: "Điểm đến quanh bạn",
    seeAll: "Xem tất cả",
    featured: "Di sản nổi bật",
    featureTitle1: "Huế — miền di sản",
    featureTitle2: "bên dòng Hương",
    featureDesc: "Đi qua lịch sử, chạm vào đời sống hôm nay.",
    mapTitle1: "Khám phá xung quanh",
    mapTitle2: "theo nhịp của riêng bạn",
    culture: "Văn hóa & trải nghiệm",
    products: "Đặc sản & thủ công",
    eventsTitle: "Sự kiện & triển lãm",
    upcomingEventsTitle: "Sự kiện gần ngày hiện tại",
    upcomingEventsSub: "4 sự kiện có ngày gần hôm nay nhất trên Vietnam.travel",
    noUpcomingEvents: "Hiện chưa có sự kiện sắp diễn ra trên Vietnam.travel.",
    all: "Tất cả",
    heritage: "Di sản",
    food: "Ẩm thực",
    craft: "Làng nghề",
    shop: "Cửa hàng",
    festival: "Lễ hội",
    exhibition: "Triển lãm",
    location: "Bật vị trí để xem khoảng cách thực tế",
    enableLocation: "Dùng vị trí của tôi",
    locationDenied:
      "Không thể lấy vị trí. Kiểm tra quyền truy cập vị trí trên thiết bị.",
    locationPermissionDenied:
      "Bạn đã từ chối quyền vị trí. Hãy bật lại trong cài đặt trình duyệt nếu muốn dùng tìm kiếm quanh bạn.",
    locationFound: "Vị trí đã xác định trên thiết bị của bạn.",
    route: "Chỉ đường",
    details: "Chi tiết",
    favorite: "Yêu thích",
    saved: "Đã lưu địa điểm",
    removed: "Đã bỏ khỏi yêu thích",
    near: "Gần bạn",
    distanceUnavailable: "Bật GPS để tính khoảng cách",
    locationUnverified: "Vị trí đang chờ xác minh",
    mapDefaultArea:
      "Bản đồ đang hiển thị các điểm tham quan Huế đã được xác minh",
    hours: "Giờ hoạt động",
    price: "Giá vé",
    address: "Địa chỉ",
    story: "Câu chuyện di sản",
    mapTitle: "Bản đồ khám phá",
    mapSub: "Bản đồ OpenStreetMap · vị trí chỉ dùng sau khi bạn cho phép",
    eventsSub: "Lịch hoạt động và sự kiện địa phương",
    eventsAllNote: "Toàn bộ sự kiện đang được liệt kê trên cổng Du lịch Việt Nam.",
    eventsLocationPrompt: "Chọn tỉnh/thành hoặc bật vị trí để xem sự kiện quanh bạn.",
    loadingEvents: "Đang tải sự kiện từ trang Du lịch Việt Nam...",
    officialEventsUnavailable: "Chưa kết nối được nguồn sự kiện chính thức. Hãy mở lịch trực tiếp bên dưới.",
    noOfficialEventsNearby: "Trang Du lịch Việt Nam hiện chưa liệt kê sự kiện sắp tới tại khu vực này.",
    eventPlanned: "Theo kế hoạch",
    eventOfficial: "Có nguồn chính thức",
    officialSource: "Nguồn chính thức",
    officialCalendar: "Mở lịch sự kiện quốc gia",
    officialEventsNote: "Lịch bên dưới dẫn tới nguồn chính thức; mục ghi dự kiến có thể thay đổi.",
    eventsFallbackYear: "Không có sự kiện sắp tới tại tỉnh này; đang hiển thị tất cả sự kiện năm {year} trên Vietnam.travel.",
    upcoming: "Sắp diễn ra",
    ongoing: "Đang diễn ra",
    ended: "Đã kết thúc",
    verified: "Chưa xác minh lịch chính thức",
    cart: "Giỏ hàng",
    emptyCart: "Giỏ hàng của bạn đang trống.",
    total: "Tạm tính",
    checkout: "Tiến hành đặt hàng",
    paymentUnavailable:
      "Thanh toán chưa được cấu hình. Chưa có giao dịch nào được tạo.",
    marketTitle: "Đặc sản & thủ công Việt",
    marketSub: "Khám phá sản phẩm từ các cửa hàng địa phương.",
    addCart: "Thêm vào giỏ",
    outOfStock: "Hết hàng",
    origin: "Xuất xứ",
    seller: "Người bán",
    noStock: "Số lượng vượt tồn kho hiển thị.",
    login: "Đăng nhập",
    logout: "Đăng xuất",
    guest: "Khách tham quan",
    guestText:
      "Bạn có thể khám phá và lưu địa điểm trên thiết bị mà không cần tài khoản.",
    loginText: "Đăng nhập để quản lý hồ sơ và đồng bộ dữ liệu của bạn.",
    email: "Email",
    password: "Mật khẩu",
    signIn: "Đăng nhập",
    signUp: "Tạo tài khoản",
    authConfig:
      "Cần cấu hình Supabase để bật xác thực thật. Chưa tạo tài khoản demo.",
    authRequired: "Đăng nhập bằng Supabase để tiếp tục.",
    dashboard: "Cổng đối tác",
    admin: "Quản trị",
    business: "Doanh nghiệp",
    notConfigured:
      "Kết nối Supabase và phân quyền RLS trước khi dùng cổng này.",
    qr: "QR du lịch",
    qrText: "Mã QR này mở trang thông tin công khai của địa điểm.",
    share: "Chia sẻ",
    copy: "Sao chép liên kết",
    copied: "Đã sao chép liên kết.",
    language: "Ngôn ngữ",
    plan: "Lịch trình",
    addPlan: "Thêm vào lịch trình",
    planSaved: "Đã lưu vào lịch trình trên thiết bị.",
    emptySearch: "Không tìm thấy nội dung phù hợp.",
    close: "Đóng",
    sponsored: "Tài trợ",
    noAds: "Không có nội dung quảng cáo được xác minh.",
    categoryAll: "Tất cả",
    craftProducts: "Thủ công",
    specialties: "Đặc sản",
    fashion: "Thời trang",
    samplePrice: "Giá minh họa",
    sampleCatalog: "Danh mục minh họa · chưa xác minh người bán",
  },
  en: {
    home: "Home",
    explore: "Discover",
    map: "Map",
    events: "Events",
    account: "Account",
    market: "Marketplace",
    search: "Search heritage, food, products...",
    discover: "Discover Vietnam",
    discoverSub:
      "Living heritage, local culture, and stories worth remembering.",
    categories: "Explore by interest",
    nearby: "Places around you",
    seeAll: "See all",
    featured: "Featured heritage",
    featureTitle1: "Huế — a heritage region",
    featureTitle2: "by the Perfume River",
    featureDesc: "Walk through history, touch life today.",
    mapTitle1: "Explore around you",
    mapTitle2: "at your own pace",
    culture: "Culture & experiences",
    products: "Local goods & crafts",
    eventsTitle: "Events & exhibitions",
    upcomingEventsTitle: "Events near today",
    upcomingEventsSub: "The 4 events closest to today on Vietnam.travel",
    noUpcomingEvents: "There are no upcoming events listed on Vietnam.travel.",
    all: "All",
    heritage: "Heritage",
    food: "Food",
    craft: "Craft villages",
    shop: "Shops",
    festival: "Festivals",
    exhibition: "Exhibitions",
    location: "Enable location for real distances",
    enableLocation: "Use my location",
    locationDenied:
      "Could not get your location. Check device location settings.",
    locationPermissionDenied:
      "Location access was denied. You can enable it in browser settings to use nearby search.",
    locationFound: "Your device location is available.",
    route: "Directions",
    details: "Details",
    favorite: "Save",
    saved: "Place saved",
    removed: "Removed from saved places",
    near: "Nearby",
    distanceUnavailable: "Enable GPS to calculate distance",
    hours: "Opening hours",
    price: "Admission",
    address: "Address",
    story: "Heritage story",
    mapTitle: "Explore the map",
    mapSub: "OpenStreetMap · location is only used with your permission",
    eventsSub: "Local events and activities",
    eventsAllNote: "All events currently listed on the Vietnam Tourism website.",
    eventsLocationPrompt: "Choose a province or enable location to see nearby events.",
    loadingEvents: "Loading events from Vietnam Tourism...",
    officialEventsUnavailable: "Could not connect to the official event source. Open the calendar below.",
    noOfficialEventsNearby: "Vietnam Tourism does not currently list upcoming events for this area.",
    eventPlanned: "Planned",
    eventOfficial: "Official source",
    officialSource: "Official source",
    officialCalendar: "Open the national event calendar",
    officialEventsNote: "Events below link to official sources; planned dates may change.",
    eventsFallbackYear: "No upcoming events are listed for this province; showing all Vietnam.travel events for {year}.",
    upcoming: "Upcoming",
    ongoing: "Happening",
    ended: "Ended",
    verified: "Official schedule not verified",
    cart: "Cart",
    emptyCart: "Your cart is empty.",
    total: "Subtotal",
    checkout: "Continue to checkout",
    paymentUnavailable:
      "Payments are not configured. No transaction was created.",
    marketTitle: "Vietnamese crafts & specialties",
    marketSub: "Discover products from local sellers.",
    addCart: "Add to cart",
    outOfStock: "Out of stock",
    origin: "Origin",
    seller: "Seller",
    noStock: "Quantity exceeds displayed stock.",
    login: "Sign in",
    logout: "Sign out",
    guest: "Guest visitor",
    guestText: "Explore and save places on this device without an account.",
    loginText: "Sign in to manage your profile and sync your data.",
    email: "Email",
    password: "Password",
    signIn: "Sign in",
    signUp: "Create account",
    authConfig:
      "Configure Supabase to enable real authentication. No demo account was created.",
    authRequired: "Sign in with Supabase to continue.",
    dashboard: "Partner portal",
    admin: "Administration",
    business: "Business",
    notConfigured:
      "Connect Supabase and configure RLS before using this portal.",
    qr: "Travel QR",
    qrText: "This QR opens the public information page for this place.",
    share: "Share",
    copy: "Copy link",
    copied: "Link copied.",
    language: "Language",
    plan: "Itinerary",
    addPlan: "Add to itinerary",
    planSaved: "Saved to your itinerary on this device.",
    emptySearch: "No matching content found.",
    close: "Close",
    sponsored: "Sponsored",
    noAds: "No verified sponsored content.",
  },
  ko: {
    home: "홈",
    explore: "탐색",
    map: "지도",
    events: "행사",
    account: "계정",
    market: "마켓",
    search: "유산, 음식, 상품 검색...",
    discover: "베트남을 발견하세요",
    discoverSub: "살아있는 유산, 지역 문화, 기억에 남을 이야기.",
    categories: "주제별 탐색",
    nearby: "주변 명소",
    seeAll: "모두 보기",
    featured: "주요 유산",
    featureTitle1: "후에 — 유산의 지역",
    featureTitle2: "향하 강변에서",
    featureDesc: "역사를 거닐며 오늘의 삶을 만나보세요.",
    mapTitle1: "주변을 탐험하세요",
    mapTitle2: "당신의 속도에 맞춰",
    culture: "문화와 체험",
    products: "지역 특산품과 공예",
    eventsTitle: "행사 및 전시",
    upcomingEventsTitle: "오늘과 가까운 행사",
    upcomingEventsSub: "Vietnam.travel에서 오늘과 날짜가 가장 가까운 행사 4개",
    noUpcomingEvents: "Vietnam.travel에 예정된 행사가 없습니다.",
    all: "전체",
    heritage: "유산",
    food: "음식",
    craft: "공예 마을",
    shop: "상점",
    festival: "축제",
    exhibition: "전시",
    location: "실제 거리를 보려면 위치를 허용하세요",
    enableLocation: "내 위치 사용",
    locationDenied: "위치를 가져올 수 없습니다. 기기 권한을 확인하세요.",
    locationFound: "기기 위치를 사용할 수 있습니다.",
    route: "길 찾기",
    details: "상세 정보",
    favorite: "저장",
    saved: "장소를 저장했습니다",
    removed: "저장 목록에서 삭제했습니다",
    near: "근처",
    distanceUnavailable: "거리를 계산하려면 GPS를 켜세요",
    hours: "운영 시간",
    price: "입장료",
    address: "주소",
    story: "유산 이야기",
    mapTitle: "탐험 지도",
    mapSub: "OpenStreetMap · 위치는 동의 후에만 사용됩니다",
    eventsSub: "지역 행사와 활동",
    eventsAllNote: "현재 Vietnam Tourism 웹사이트에 등록된 전체 행사입니다.",
    eventsLocationPrompt: "주변 행사를 보려면 지역을 선택하거나 위치를 켜세요.",
    loadingEvents: "이벤트 정보를 불러오는 중...",
    officialEventsUnavailable: "공식 행사 정보에 연결할 수 없습니다. 아래 일정표를 확인해 주세요.",
    noOfficialEventsNearby: "현재 이 지역의 예정 행사가 등록되어 있지 않습니다.",
    eventPlanned: "계획됨",
    eventOfficial: "공식 출처 확인",
    officialSource: "공식 출처",
    officialCalendar: "국가 행사 일정 열기",
    officialEventsNote: "하단 일정은 공식 출처를 링크하며 예정 일정은 변경될 수 있습니다.",
    eventsFallbackYear: "이 지역에 예정된 행사가 없어 {year}년 Vietnam.travel 전체 행사를 보여줍니다.",
    upcoming: "예정",
    ongoing: "진행 중",
    ended: "종료",
    verified: "공식 일정 미확인",
    cart: "장바구니",
    emptyCart: "장바구니가 비어 있습니다.",
    total: "합계",
    checkout: "주문 진행",
    paymentUnavailable:
      "결제가 설정되지 않았습니다. 거래가 생성되지 않았습니다.",
    marketTitle: "베트남 특산품과 공예품",
    marketSub: "지역 판매자의 상품을 둘러보세요.",
    addCart: "장바구니 담기",
    outOfStock: "품절",
    origin: "원산지",
    seller: "판매자",
    noStock: "수량이 표시된 재고를 초과합니다.",
    login: "로그인",
    logout: "로그아웃",
    guest: "방문자",
    guestText: "계정 없이 이 기기에서 장소를 둘러보고 저장할 수 있습니다.",
    loginText: "프로필 관리와 데이터 동기화를 위해 로그인하세요.",
    email: "이메일",
    password: "비밀번호",
    signIn: "로그인",
    signUp: "계정 만들기",
    authConfig:
      "실제 인증을 사용하려면 Supabase를 설정하세요. 데모 계정은 만들지 않았습니다.",
    authRequired: "계속하려면 Supabase로 로그인하세요.",
    dashboard: "파트너 포털",
    admin: "관리자",
    business: "비즈니스",
    notConfigured: "포털 이용 전에 Supabase 연결 및 RLS 설정이 필요합니다.",
    qr: "여행 QR",
    qrText: "이 QR은 장소 공개 정보 페이지를 엽니다.",
    share: "공유",
    copy: "링크 복사",
    copied: "링크를 복사했습니다.",
    language: "언어",
    plan: "일정",
    addPlan: "일정에 추가",
    planSaved: "이 기기의 일정에 저장했습니다.",
    emptySearch: "검색 결과가 없습니다.",
    close: "닫기",
    sponsored: "광고",
    noAds: "확인된 광고 콘텐츠가 없습니다.",
  },
  ja: {
    home: "ホーム",
    explore: "探索",
    map: "地図",
    events: "イベント",
    account: "アカウント",
    market: "マーケット",
    search: "遺産、料理、商品を検索...",
    discover: "ベトナムを発見",
    discoverSub: "生きた遺産、地域文化、心に残る物語。",
    categories: "テーマから探す",
    nearby: "近くのスポット",
    seeAll: "すべて見る",
    featured: "注目の遺産",
    featureTitle1: "フエ — 遺産の地域",
    featureTitle2: "パフューム川のほとりで",
    featureDesc: "歴史を歩き、今日の暮らしに触れる。",
    mapTitle1: "周辺を探索",
    mapTitle2: "自分のペースで",
    culture: "文化と体験",
    products: "特産品と工芸品",
    eventsTitle: "イベントと展示",
    upcomingEventsTitle: "今日に近いイベント",
    upcomingEventsSub: "Vietnam.travelで今日に日付が最も近いイベント4件",
    noUpcomingEvents: "Vietnam.travelに近日開催のイベントはありません。",
    all: "すべて",
    heritage: "遺産",
    food: "料理",
    craft: "工芸村",
    shop: "店舗",
    festival: "祭り",
    exhibition: "展示",
    location: "距離を表示するには位置情報を許可してください",
    enableLocation: "現在地を使う",
    locationDenied: "位置情報を取得できません。端末の権限を確認してください。",
    locationFound: "端末の位置情報を利用できます。",
    route: "道順",
    details: "詳細",
    favorite: "保存",
    saved: "スポットを保存しました",
    removed: "保存リストから削除しました",
    near: "近く",
    distanceUnavailable: "距離計算にはGPSを有効にしてください",
    hours: "営業時間",
    price: "入場料",
    address: "住所",
    story: "遺産の物語",
    mapTitle: "探索マップ",
    mapSub: "OpenStreetMap · 位置情報は許可後のみ使用します",
    eventsSub: "地域のイベントとアクティビティ",
    eventsAllNote: "Vietnam Tourismのサイトに現在掲載されている全イベントです。",
    eventsLocationPrompt: "近くのイベントを見るには、都道府県を選ぶか位置情報を有効にしてください。",
    loadingEvents: "イベントを読み込み中...",
    officialEventsUnavailable: "公式イベント情報に接続できません。下の日程表をご確認ください。",
    noOfficialEventsNearby: "現在、この地域で予定されているイベントは公開されていません。",
    eventPlanned: "予定",
    eventOfficial: "公式情報あり",
    officialSource: "公式情報",
    officialCalendar: "全国のイベント日程を開く",
    officialEventsNote: "以下の情報は公式サイトに基づきます。予定は変更される場合があります。",
    eventsFallbackYear: "この地域に予定イベントがないため、Vietnam.travelの{year}年全イベントを表示しています。",
    upcoming: "開催予定",
    ongoing: "開催中",
    ended: "終了",
    verified: "公式日程未確認",
    cart: "カート",
    emptyCart: "カートは空です。",
    total: "小計",
    checkout: "注文へ進む",
    paymentUnavailable: "決済は未設定です。取引は作成されていません。",
    marketTitle: "ベトナムの特産品と工芸",
    marketSub: "地元の販売者の商品をご覧ください。",
    addCart: "カートに追加",
    outOfStock: "在庫切れ",
    origin: "原産地",
    seller: "販売者",
    noStock: "数量が表示在庫を超えています。",
    login: "ログイン",
    logout: "ログアウト",
    guest: "ゲスト",
    guestText: "アカウントなしでこの端末からスポットを閲覧・保存できます。",
    loginText: "プロフィール管理とデータ同期にはログインしてください。",
    email: "メールアドレス",
    password: "パスワード",
    signIn: "ログイン",
    signUp: "アカウント作成",
    authConfig:
      "実際の認証にはSupabaseの設定が必要です。デモアカウントは作成していません。",
    authRequired: "続行するにはSupabaseでログインしてください。",
    dashboard: "パートナーポータル",
    admin: "管理",
    business: "事業者",
    notConfigured: "利用にはSupabase接続とRLS設定が必要です。",
    qr: "旅行QR",
    qrText: "このQRはスポットの公開情報ページを開きます。",
    share: "共有",
    copy: "リンクをコピー",
    copied: "リンクをコピーしました。",
    language: "言語",
    plan: "旅程",
    addPlan: "旅程に追加",
    planSaved: "この端末の旅程に保存しました。",
    emptySearch: "該当する内容はありません。",
    close: "閉じる",
    sponsored: "広告",
    noAds: "確認済みの広告はありません。",
  },
  zh: {
    home: "首页",
    explore: "探索",
    map: "地图",
    events: "活动",
    account: "账户",
    market: "市集",
    search: "搜索遗产、美食和商品...",
    discover: "探索越南",
    discoverSub: "鲜活的遗产、地方文化与难忘故事。",
    categories: "按主题探索",
    nearby: "附近地点",
    seeAll: "查看全部",
    featured: "精选遗产",
    featureTitle1: "顺化 — 遗产之地",
    featureTitle2: "香江之畔",
    featureDesc: "走过历史，触碰今日生活。",
    mapTitle1: "探索周边",
    mapTitle2: "按你的节奏",
    culture: "文化与体验",
    products: "地方特产与手工艺",
    eventsTitle: "活动与展览",
    upcomingEventsTitle: "日期接近今天的活动",
    upcomingEventsSub: "Vietnam.travel 上日期最接近今天的 4 场活动",
    noUpcomingEvents: "Vietnam.travel 上暂无即将举行的活动。",
    all: "全部",
    heritage: "遗产",
    food: "美食",
    craft: "手工艺村",
    shop: "商店",
    festival: "节庆",
    exhibition: "展览",
    location: "开启定位以查看实际距离",
    enableLocation: "使用我的位置",
    locationDenied: "无法获取位置，请检查设备权限。",
    locationFound: "设备定位已启用。",
    route: "路线",
    details: "详情",
    favorite: "收藏",
    saved: "已收藏地点",
    removed: "已取消收藏",
    near: "附近",
    distanceUnavailable: "开启 GPS 后计算距离",
    hours: "营业时间",
    price: "门票",
    address: "地址",
    story: "遗产故事",
    mapTitle: "探索地图",
    mapSub: "OpenStreetMap · 仅在授权后使用位置",
    eventsSub: "本地活动与体验",
    eventsAllNote: "Vietnam Tourism 网站目前列出的所有活动。",
    eventsLocationPrompt: "选择省市或开启定位，查看附近活动。",
    loadingEvents: "正在从越南旅游网站加载活动...",
    officialEventsUnavailable: "暂时无法连接官方活动来源，请查看下方的日历。",
    noOfficialEventsNearby: "越南旅游网站目前没有列出该地区的近期活动。",
    eventPlanned: "计划中",
    eventOfficial: "来自官方信息",
    officialSource: "官方来源",
    officialCalendar: "打开全国活动日历",
    officialEventsNote: "以下活动链接到官方来源；计划时间可能会变更。",
    eventsFallbackYear: "该省市目前没有即将举办的活动，现显示 Vietnam.travel {year} 年的全部活动。",
    upcoming: "即将举行",
    ongoing: "进行中",
    ended: "已结束",
    verified: "官方日程尚未核实",
    cart: "购物车",
    emptyCart: "购物车为空。",
    total: "小计",
    checkout: "继续下单",
    paymentUnavailable: "尚未配置支付，未创建任何交易。",
    marketTitle: "越南特产与手工艺",
    marketSub: "浏览本地商家的商品。",
    addCart: "加入购物车",
    outOfStock: "缺货",
    origin: "产地",
    seller: "商家",
    noStock: "数量超过显示库存。",
    login: "登录",
    logout: "退出登录",
    guest: "访客",
    guestText: "无需账户即可在此设备上浏览和收藏地点。",
    loginText: "登录以管理个人资料并同步数据。",
    email: "电子邮箱",
    password: "密码",
    signIn: "登录",
    signUp: "创建账户",
    authConfig: "请配置 Supabase 以启用真实身份验证。未创建演示账户。",
    authRequired: "请使用 Supabase 登录后继续。",
    dashboard: "合作伙伴",
    admin: "管理后台",
    business: "商家",
    notConfigured: "使用前请连接 Supabase 并配置 RLS。",
    qr: "旅游二维码",
    qrText: "此二维码打开地点公开信息页。",
    share: "分享",
    copy: "复制链接",
    copied: "链接已复制。",
    language: "语言",
    plan: "行程",
    addPlan: "加入行程",
    planSaved: "已保存到此设备的行程。",
    emptySearch: "没有找到匹配内容。",
    close: "关闭",
    sponsored: "赞助",
    noAds: "暂无已验证的赞助内容。",
  },
};
const content: Record<
  Locale,
  Record<string, { description: string; story: string; address: string }>
> = {
  vi: {},
  en: {
    "imperial-city": {
      description:
        "The palace complex of the Nguyễn dynasty in the heart of the former imperial capital.",
      story:
        "Built from the early 19th century, the Imperial City was the political and cultural center of the Nguyễn dynasty. Its citadel walls, palaces, and gates preserve Vietnamese court architecture.",
      address: "Phú Hậu, Huế",
    },
    "thien-mu": {
      description:
        "An ancient pagoda beside the Perfume River and a symbol of Huế.",
      story:
        "Thien Mu Pagoda is tied to the history of Thuận Hóa and is among the best-known pagodas in central Vietnam.",
      address: "Hà Khê Hill, Kim Long ward, Huế",
    },
    "dong-ba": {
      description:
        "A historic market for local specialties, dishes, and everyday life.",
      story:
        "Explore Huế food and local produce. Ask for prices before buying and respect the market as a place where residents shop.",
      address: "Trần Hưng Đạo Street, Huế",
    },
    "conical-village": {
      description:
        "Learn about conical-hat making and the stories of local artisans.",
      story:
        "Families in Phú Hồ have preserved this craft for generations. Please ask before photographing artisans.",
      address: "Phú Hồ, Phú Vang, Huế",
    },
    "bun-bo-hue": {
      description:
        "A hearty noodle soup known for the distinctive flavors of Huế.",
      story:
        "A local food suggestion. Confirm opening hours and menu directly with the business.",
      address: "Central Huế",
    },
    "silk-store": {
      description:
        "Silk, conical hats, and crafts inspired by the imperial city.",
      story:
        "A local crafts shop suggestion. Check product origin and seller information before purchasing.",
      address: "Central Huế",
    },
  },
  ko: {
    "imperial-city": {
      description: "후에 옛 수도 중심에 있는 응우옌 왕조의 궁전 단지입니다.",
      story:
        "19세기 초부터 건설된 황성은 응우옌 왕조의 정치·문화 중심지였습니다. 성벽과 궁전은 베트남 궁중 건축을 보여줍니다.",
      address: "후에 푸허우",
    },
    "thien-mu": {
      description: "향강 옆에 자리한 고찰로 후에의 상징입니다.",
      story:
        "티엔무 사원은 투언호아의 역사와 함께하며 베트남 중부에서 가장 잘 알려진 사찰 중 하나입니다.",
      address: "후에 낌롱 하케 언덕",
    },
    "dong-ba": {
      description: "지역 특산품과 음식, 일상을 만날 수 있는 오래된 시장입니다.",
      story:
        "후에의 음식과 지역 농산물을 둘러보세요. 구매 전 가격을 확인하고 주민의 생활 공간을 존중해 주세요.",
      address: "후에 쩐흥다오 거리",
    },
    "conical-village": {
      description: "전통 삿갓 제작과 장인의 이야기를 만나보세요.",
      story:
        "푸호 지역의 가정들이 여러 세대에 걸쳐 수공예를 이어오고 있습니다. 장인 촬영 전 허락을 구해 주세요.",
      address: "후에 푸방 푸호",
    },
    "bun-bo-hue": {
      description: "후에 특유의 풍미를 담은 진한 소고기 쌀국수입니다.",
      story:
        "현지 음식 추천입니다. 영업시간과 메뉴는 업체에 직접 확인해 주세요.",
      address: "후에 시내",
    },
    "silk-store": {
      description: "옛 수도에서 영감을 받은 비단과 수공예품입니다.",
      story:
        "현지 공예품 매장 추천입니다. 구매 전 원산지와 판매자 정보를 확인하세요.",
      address: "후에 시내",
    },
  },
  ja: {
    "imperial-city": {
      description: "古都フエの中心にあるグエン朝の宮殿群です。",
      story:
        "19世紀初頭から建設され、グエン朝の政治・文化の中心でした。城壁、宮殿、門にベトナム宮廷建築の面影が残ります。",
      address: "フエ市フーハウ",
    },
    "thien-mu": {
      description: "香江のほとりに建つ古刹で、フエの象徴です。",
      story:
        "ティエンムー寺はトゥアンホアの歴史と結びつき、中部ベトナムでよく知られる寺院の一つです。",
      address: "フエ市キムロン、ハーケー丘",
    },
    "dong-ba": {
      description: "地元の特産品や料理、暮らしに出会える歴史ある市場です。",
      story:
        "フエの食文化と地元の産物を楽しめます。購入前に価格を確認し、地域の生活の場を尊重してください。",
      address: "フエ市チャンフンダオ通り",
    },
    "conical-village": {
      description: "笠づくりの伝統と職人の物語に触れられます。",
      story:
        "フーホーの人々が世代を超えて手仕事を受け継いでいます。職人を撮影する前に許可を得てください。",
      address: "フエ市フーヴァン、フーホー",
    },
    "bun-bo-hue": {
      description: "フエならではの味わいを楽しめる牛肉入り米麺です。",
      story:
        "地元料理のご紹介です。営業時間とメニューは店舗に直接ご確認ください。",
      address: "フエ市中心部",
    },
    "silk-store": {
      description: "古都に着想を得たシルクや手工芸品をご紹介します。",
      story:
        "地元工芸店のご紹介です。購入前に原産地と販売者情報をご確認ください。",
      address: "フエ市中心部",
    },
  },
  zh: {
    "imperial-city": {
      description: "位于顺化古都中心的阮朝宫殿建筑群。",
      story:
        "皇城始建于19世纪初，是阮朝的政治与文化中心。城墙、宫殿和城门展现了越南宫廷建筑风格。",
      address: "顺化市富厚坊",
    },
    "thien-mu": {
      description: "香江畔的古寺，是顺化的重要象征。",
      story: "天姥寺与顺化地区的历史紧密相连，是越南中部知名寺庙之一。",
      address: "顺化市金龙坊河溪丘",
    },
    "dong-ba": {
      description: "历史悠久的市场，可体验当地特产、美食与日常生活。",
      story:
        "这里可以探索顺化美食和地方物产。购买前请询价，并尊重当地居民的生活空间。",
      address: "顺化市陈兴道街",
    },
    "conical-village": {
      description: "了解斗笠制作技艺与当地手工艺人的故事。",
      story: "富湖地区的家庭世代传承这项手工艺。拍摄手工艺人前请先征求同意。",
      address: "顺化市富荣县富湖",
    },
    "bun-bo-hue": {
      description: "以顺化独特风味为特色的牛肉米线。",
      story: "本地美食推荐。营业时间和菜单请直接向商家确认。",
      address: "顺化市中心",
    },
    "silk-store": {
      description: "展示以顺化古都为灵感的丝绸与手工艺品。",
      story: "本地手工艺店推荐。购买前请核实产品来源与卖家信息。",
      address: "顺化市中心",
    },
  },
};
export const placeText = (
  locale: Locale,
  id: string,
  field: "description" | "story" | "address" | "hours" | "price",
  fallback: string,
) => {
  const generic: Record<
    string,
    Record<Locale, Record<"description" | "story" | "address", string>>
  > = {
    "bun-bo-hue": {
      vi: {
        description: "Khám phá các món Huế tại khu vực chợ Đông Ba.",
        story:
          "Gợi ý khám phá ẩm thực theo khu vực, không phải một nhà hàng cụ thể. Hãy hỏi giá và thông tin dị ứng trực tiếp tại gian hàng.",
        address: "Khu vực chợ Đông Ba, Huế",
      },
      en: {
        description: "Explore Huế dishes around Đông Ba Market.",
        story:
          "A neighborhood food suggestion, not a specific restaurant. Ask vendors about prices and allergens.",
        address: "Around Đông Ba Market, Huế",
      },
      ko: {
        description: "동바 시장 주변에서 후에 음식을 둘러보세요.",
        story:
          "특정 식당이 아닌 지역 음식 탐방 제안입니다. 가격과 알레르기 정보를 판매자에게 확인하세요.",
        address: "후에 동바 시장 주변",
      },
      ja: {
        description: "ドンバ市場周辺でフエ料理を楽しめます。",
        story:
          "特定の飲食店ではなく、周辺の食文化のご案内です。価格やアレルギー情報は各店舗にご確認ください。",
        address: "フエ・ドンバ市場周辺",
      },
      zh: {
        description: "探索东巴市场周边的顺化美食。",
        story: "这是区域美食推荐，并非具体餐厅。请向摊主确认价格和过敏原信息。",
        address: "顺化东巴市场周边",
      },
    },
    "silk-store": {
      vi: {
        description:
          "Tìm hiểu sản phẩm thủ công Huế tại các điểm bán đã được xác minh.",
        story:
          "Chạm Việt chưa xác minh cửa hàng cụ thể trong danh sách này. Kiểm tra người bán và xuất xứ trước khi mua.",
        address: "Vị trí đang chờ xác minh",
      },
      en: {
        description: "Explore Huế crafts through verified local sellers.",
        story:
          "Chạm Việt has not verified a specific shop in this listing. Check the seller and product origin before buying.",
        address: "Location pending verification",
      },
      ko: {
        description: "확인된 현지 판매자를 통해 후에 공예품을 살펴보세요.",
        story:
          "이 목록의 특정 상점은 아직 확인되지 않았습니다. 구매 전 판매자와 원산지를 확인하세요.",
        address: "위치 확인 대기 중",
      },
      ja: {
        description: "確認済みの地元販売者を通じてフエの工芸品をご覧ください。",
        story:
          "この掲載にある特定の店舗は未確認です。購入前に販売者と原産地をご確認ください。",
        address: "位置情報の確認待ち",
      },
      zh: {
        description: "通过已核实的本地商家了解顺化手工艺品。",
        story: "此条目尚未核实具体店铺。购买前请确认卖家和商品来源。",
        address: "位置待核实",
      },
    },
  };
  if (
    (field === "description" || field === "story" || field === "address") &&
    generic[id]
  )
    return generic[id][locale][field];
  if (field === "hours")
    return (
      {
        vi: "Vui lòng xác nhận trực tiếp trước khi ghé",
        en: "Please confirm directly before visiting",
        ko: "방문 전 운영 정보를 직접 확인하세요",
        ja: "訪問前に営業情報をご確認ください",
        zh: "到访前请直接确认开放信息",
      } satisfies Record<Locale, string>
    )[locale];
  if (field === "price")
    return (
      {
        vi: "Chưa có giá được xác minh",
        en: "No verified price available",
        ko: "확인된 요금 정보 없음",
        ja: "確認済み料金情報なし",
        zh: "暂无已核实价格",
      } satisfies Record<Locale, string>
    )[locale];
  if (field === "address" && !content[locale]?.[id]?.address)
    return (
      {
        vi: "Vị trí đang chờ xác minh",
        en: "Location pending verification",
        ko: "위치 확인 대기 중",
        ja: "位置情報の確認待ち",
        zh: "位置待核实",
      } satisfies Record<Locale, string>
    )[locale];
  return content[locale]?.[id]?.[field] ?? fallback;
};
type ProductField = "name" | "origin" | "description" | "category";
const productContent: Record<
  Locale,
  Record<string, Record<ProductField, string>>
> = {
  vi: {},
  en: {
    "ao-dai": {
      name: "Handcrafted silk áo dài",
      origin: "Huế, Vietnam · origin unverified",
      description:
        "Illustrative listing; seller not verified. Not available to purchase.",
      category: "Fashion",
    },
    "non-la": {
      name: "Handmade conical hat",
      origin: "Phú Hồ, Huế · origin unverified",
      description:
        "Illustrative listing; seller not verified. Not available to purchase.",
      category: "Crafts",
    },
    tea: {
      name: "Herbal tea",
      origin: "Unverified",
      description:
        "Illustrative listing; seller not verified. Not available to purchase.",
      category: "Specialties",
    },
    fan: {
      name: "Huế patterned paper fan",
      origin: "Huế, Vietnam · origin unverified",
      description:
        "Illustrative listing; seller not verified. Not available to purchase.",
      category: "Crafts",
    },
  },
  ko: {
    "ao-dai": {
      name: "수공예 실크 아오자이",
      origin: "후에 · 원산지 미확인",
      description:
        "예시 상품입니다. 판매자가 확인되지 않아 구매할 수 없습니다.",
      category: "패션",
    },
    "non-la": {
      name: "수제 삿갓",
      origin: "후에 푸호 · 원산지 미확인",
      description:
        "예시 상품입니다. 판매자가 확인되지 않아 구매할 수 없습니다.",
      category: "공예품",
    },
    tea: {
      name: "허브차",
      origin: "미확인",
      description:
        "예시 상품입니다. 판매자가 확인되지 않아 구매할 수 없습니다.",
      category: "특산품",
    },
    fan: {
      name: "후에 문양 종이 부채",
      origin: "후에 · 원산지 미확인",
      description:
        "예시 상품입니다. 판매자가 확인되지 않아 구매할 수 없습니다.",
      category: "공예품",
    },
  },
  ja: {
    "ao-dai": {
      name: "手作りシルクのアオザイ",
      origin: "フエ · 原産地未確認",
      description: "サンプル商品です。販売者未確認のため購入できません。",
      category: "ファッション",
    },
    "non-la": {
      name: "手作りのノンラー",
      origin: "フエ・フーホー · 原産地未確認",
      description: "サンプル商品です。販売者未確認のため購入できません。",
      category: "工芸品",
    },
    tea: {
      name: "ハーブティー",
      origin: "未確認",
      description: "サンプル商品です。販売者未確認のため購入できません。",
      category: "特産品",
    },
    fan: {
      name: "フエ模様の紙うちわ",
      origin: "フエ · 原産地未確認",
      description: "サンプル商品です。販売者未確認のため購入できません。",
      category: "工芸品",
    },
  },
  zh: {
    "ao-dai": {
      name: "手工丝绸奥黛",
      origin: "顺化 · 来源未核实",
      description: "示例商品，卖家未经核实，暂不可购买。",
      category: "服饰",
    },
    "non-la": {
      name: "手工斗笠",
      origin: "顺化富湖 · 来源未核实",
      description: "示例商品，卖家未经核实，暂不可购买。",
      category: "手工艺",
    },
    tea: {
      name: "草本茶",
      origin: "未核实",
      description: "示例商品，卖家未经核实，暂不可购买。",
      category: "特产",
    },
    fan: {
      name: "顺化纹样纸扇",
      origin: "顺化 · 来源未核实",
      description: "示例商品，卖家未经核实，暂不可购买。",
      category: "手工艺",
    },
  },
};
export const productText = (
  locale: Locale,
  id: string,
  field: ProductField,
  fallback: string,
) => productContent[locale]?.[id]?.[field] ?? fallback;
type EventField = "name" | "venue" | "date" | "description";
const eventContent: Record<
  Locale,
  Record<string, Record<EventField, string>>
> = {
  vi: {},
  en: {
    "ao-dai-festival": {
      name: "Huế Ao Dai Festival",
      venue: "Huế Imperial City",
      date: "",
      description:
        "Ao dai, heritage and traditional rituals within the Huế Festival. Dates may change yearly.",
    },
    "thien-mu-festival": {
      name: "Thiên Mụ Pagoda Festival",
      venue: "Thiên Mụ Pagoda",
      date: "",
      description:
        "Buddha's birthday ceremony (15th of the 7th lunar month) with a procession and traditional rites by the Perfume River.",
    },
    "cau-ngu": {
      name: "Cầu Ngư Festival",
      venue: "Thuận An coast",
      date: "",
      description:
        "A fishing community festival praying for a safe catch, held on the 12th–14th of the 1st lunar month.",
    },
    "trung-thu": {
      name: "Huế Mid-Autumn Festival",
      venue: "Nguyễn Đình Chiểu walking street",
      date: "",
      description:
        "Lantern parades, lion dances and Mid-Autumn activities. Held on the 15th of the 8th lunar month.",
    },
  },
  ko: {
    "ao-dai-festival": {
      name: "후에 아오자이 축제",
      venue: "후에 황성",
      date: "",
      description:
        "아오자이, 유산, 전통 의례가 후에 축제 기간에 펼쳐집니다. 날짜는 해마다 바뀔 수 있습니다.",
    },
    "thien-mu-festival": {
      name: "티엔무 사원 축제",
      venue: "티엔무 사원",
      date: "",
      description:
        "음력 7월 15일 부처님 오신 날 기념 법회와 전통 의식이 향하 강변에서 열립니다.",
    },
    "cau-ngu": {
      name: "까우응우 축제",
      venue: "투언안 해안",
      date: "",
      description:
        "어민들의 안전한 어획을 기원하는 축제로 음력 1월 12–14일에 열립니다.",
    },
    "trung-thu": {
      name: "후에 중추절 축제",
      venue: "응우옌딘찌에우 보행자 거리",
      date: "",
      description:
        "등불 행렬, 사자춤 등 중추절 활동. 음력 8월 15일에 열립니다.",
    },
  },
  ja: {
    "ao-dai-festival": {
      name: "フエ・アオザイ祭り",
      venue: "フエ王宮",
      date: "",
      description:
        "アオザイ、遺産、伝統儀式がフエ祭りの期間中に開催。日程は年により変わります。",
    },
    "thien-mu-festival": {
      name: "ティエン・ムー寺祭り",
      venue: "ティエン・ムー寺",
      date: "",
      description:
        "旧暦7月15日の仏誕に、香水川のほとりで仏の行列と伝統儀式が行われます。",
    },
    "cau-ngu": {
      name: "カウ・グー祭り",
      venue: "トゥアンアン海岸",
      date: "",
      description: "漁師の安全な漁を祈願する祭り。旧暦1月12〜14日に開催。",
    },
    "trung-thu": {
      name: "フエ中秋節",
      venue: "グエン・ディン・チエウ遊歩道",
      date: "",
      description: "ランタン行列、獅子舞などの中秋活動。旧暦8月15日に開催。",
    },
  },
  zh: {
    "ao-dai-festival": {
      name: "顺化奥黛节",
      venue: "顺化皇城",
      date: "",
      description: "奥黛、遗产与传统仪式在顺化节期间举行。日期每年可能变动。",
    },
    "thien-mu-festival": {
      name: "天母寺节",
      venue: "天母寺",
      date: "",
      description: "农历七月十五佛诞，在香江畔举行迎佛与传统仪式。",
    },
    "cau-ngu": {
      name: "渔翁节",
      venue: "顺安海岸",
      date: "",
      description: "渔民祈求平安丰收的节日，农历正月十二至十四举行。",
    },
    "trung-thu": {
      name: "顺化中秋节",
      venue: "阮廷炤步行街",
      date: "",
      description: "灯笼游行、舞狮等中秋活动，农历八月十五举行。",
    },
  },
};
export const eventText = (
  locale: Locale,
  id: string,
  field: EventField,
  fallback: string,
) => eventContent[locale]?.[id]?.[field] ?? fallback;
const extras: Record<Locale, Record<string, string>> = {
  vi: {
    locationUnverified: "Vị trí đang chờ xác minh",
    mapDefaultArea: "Bản đồ hiển thị các điểm Huế có tọa độ đã xác minh",
    categoryAll: "Tất cả",
    craftProducts: "Thủ công",
    specialties: "Đặc sản",
    fashion: "Thời trang",
    samplePrice: "Giá minh họa",
    sampleCatalog: "Sản phẩm minh họa · người bán chưa xác minh",
    resetPassword: "Quên mật khẩu",
    resetHelp: "Nhập email để nhận liên kết đặt lại mật khẩu.",
    sendReset: "Gửi liên kết",
    forgotPassword: "Quên mật khẩu?",
    continueWithGoogle: "Tiếp tục với Google",
    continueWithFacebook: "Tiếp tục với Facebook",
    orDivider: "hoặc",
    eventNotBookable: "Lịch chưa xác minh; hiện chưa thể đăng ký tham dự.",
    businessIntro: "Cổng quản lý dành cho cửa hàng và đơn vị tổ chức.",
    adminIntro: "Quản lý nội dung, đối tác và quyền truy cập.",
    businessModules: "Quản lý cửa hàng · sản phẩm · đơn hàng · QR · quảng bá",
    adminModules:
      "Người dùng · di sản · nội dung · QR · sự kiện · quảng cáo · vai trò",
    workspaceSetup:
      "Chức năng ghi/chỉnh sửa cần kết nối Supabase và vai trò đã xác minh. Chưa hiển thị số liệu hoặc bản ghi giả.",
    slogan: "Chạm vào di sản · Kết nối giá trị Việt",
    heroKicker: "Di sản sống · Văn hóa địa phương",
    navLabel: "Điều hướng chính",
    supabaseAuth: "Đăng nhập Supabase",
    guestMode: "Khách",
    protectedAccess: "Dữ liệu được kiểm soát bằng RLS Supabase.",
    installApp: "Cài đặt Chạm Việt",
    remove: "Xóa",
    increase: "Tăng",
    decrease: "Giảm",
    emptyPlan: "Chưa có địa điểm nào trong lịch trình.",
    removePlan: "Bỏ khỏi lịch trình",
    newPasswordTitle: "Đặt mật khẩu mới",
    newPasswordDescription: "Tạo mật khẩu mới cho tài khoản Chạm Việt.",
    newPassword: "Mật khẩu mới",
    confirmPassword: "Nhập lại mật khẩu",
    savePassword: "Cập nhật mật khẩu",
    savingPassword: "Đang lưu…",
    passwordMismatch: "Mật khẩu xác nhận chưa khớp.",
    passwordUpdateFailed:
      "Không thể cập nhật mật khẩu. Hãy mở lại liên kết đặt lại mật khẩu.",
  },
  en: {
    locationUnverified: "Location pending verification",
    mapDefaultArea: "Map shows Huế places with verified coordinates",
    categoryAll: "All",
    craftProducts: "Crafts",
    specialties: "Specialties",
    fashion: "Fashion",
    samplePrice: "Illustrative price",
    sampleCatalog: "Illustrative listing · seller unverified",
    resetPassword: "Reset password",
    resetHelp: "Enter your email to receive a password reset link.",
    sendReset: "Send reset link",
    forgotPassword: "Forgot password?",
    continueWithGoogle: "Continue with Google",
    continueWithFacebook: "Continue with Facebook",
    orDivider: "or",
    eventNotBookable:
      "The schedule is unverified; registration is unavailable.",
    businessIntro: "Management portal for shops and event organizers.",
    adminIntro: "Manage content, partners, and access.",
    businessModules: "Stores · products · orders · QR · promotion",
    adminModules: "Users · heritage · content · QR · events · ads · roles",
    workspaceSetup:
      "Write and edit tools require Supabase and verified roles. No mock metrics or records are shown.",
    slogan: "Touch heritage · Connect local value",
    heroKicker: "Living heritage · Local culture",
    navLabel: "Main navigation",
    supabaseAuth: "Supabase account",
    guestMode: "Guest",
    protectedAccess: "Data access is controlled by Supabase RLS.",
    installApp: "Install Chạm Việt",
    remove: "Remove",
    increase: "Increase",
    decrease: "Decrease",
    emptyPlan: "No places in your itinerary yet.",
    removePlan: "Remove from itinerary",
    newPasswordTitle: "Set a new password",
    newPasswordDescription: "Create a new password for your Chạm Việt account.",
    newPassword: "New password",
    confirmPassword: "Confirm password",
    savePassword: "Update password",
    savingPassword: "Saving…",
    passwordMismatch: "The passwords do not match.",
    passwordUpdateFailed:
      "Could not update the password. Reopen the password reset link.",
  },
  ko: {
    locationUnverified: "위치 확인 대기 중",
    mapDefaultArea: "확인된 좌표가 있는 후에 장소를 표시합니다",
    categoryAll: "전체",
    craftProducts: "공예품",
    specialties: "특산품",
    fashion: "패션",
    samplePrice: "예시 가격",
    sampleCatalog: "예시 상품 · 판매자 미확인",
    resetPassword: "비밀번호 재설정",
    resetHelp: "비밀번호 재설정 링크를 받을 이메일을 입력하세요.",
    sendReset: "재설정 링크 보내기",
    forgotPassword: "비밀번호를 잊으셨나요?",
    continueWithGoogle: "Google로 계속하기",
    continueWithFacebook: "Facebook으로 계속하기",
    orDivider: "또는",
    eventNotBookable: "일정이 확인되지 않아 등록할 수 없습니다.",
    businessIntro: "상점 및 행사 주최자를 위한 관리 포털입니다.",
    adminIntro: "콘텐츠, 파트너 및 액세스를 관리합니다.",
    businessModules: "상점 · 상품 · 주문 · QR · 홍보",
    adminModules: "사용자 · 유산 · 콘텐츠 · QR · 행사 · 광고 · 역할",
    workspaceSetup:
      "편집 기능은 Supabase와 확인된 역할이 필요합니다. 예시 통계나 기록은 표시하지 않습니다.",
    slogan: "유산을 만나고 · 지역의 가치를 잇다",
    heroKicker: "살아있는 유산 · 지역 문화",
    navLabel: "주요 메뉴",
    supabaseAuth: "Supabase 계정",
    guestMode: "방문자",
    protectedAccess: "데이터 접근은 Supabase RLS로 제어됩니다.",
    installApp: "Chạm Việt 설치",
    remove: "삭제",
    increase: "증가",
    decrease: "감소",
    emptyPlan: "일정에 저장된 장소가 없습니다.",
    removePlan: "일정에서 제거",
    newPasswordTitle: "새 비밀번호 설정",
    newPasswordDescription: "Chạm Việt 계정의 새 비밀번호를 만드세요.",
    newPassword: "새 비밀번호",
    confirmPassword: "비밀번호 확인",
    savePassword: "비밀번호 변경",
    savingPassword: "저장 중…",
    passwordMismatch: "비밀번호가 일치하지 않습니다.",
    passwordUpdateFailed:
      "비밀번호를 변경하지 못했습니다. 재설정 링크를 다시 여세요.",
  },
  ja: {
    locationUnverified: "位置情報の確認待ち",
    mapDefaultArea: "座標を確認済みのフエのスポットを表示",
    categoryAll: "すべて",
    craftProducts: "工芸品",
    specialties: "特産品",
    fashion: "ファッション",
    samplePrice: "参考価格",
    sampleCatalog: "商品例 · 販売者未確認",
    resetPassword: "パスワードを再設定",
    resetHelp: "再設定リンクを受け取るメールアドレスを入力してください。",
    sendReset: "リンクを送信",
    forgotPassword: "パスワードをお忘れですか？",
    continueWithGoogle: "Google で続行",
    continueWithFacebook: "Facebook で続行",
    orDivider: "または",
    eventNotBookable: "日程未確認のため、参加登録はできません。",
    businessIntro: "店舗およびイベント主催者向けの管理ポータルです。",
    adminIntro: "コンテンツ、パートナー、アクセスを管理します。",
    businessModules: "店舗 · 商品 · 注文 · QR · 広告",
    adminModules: "ユーザー · 遺産 · コンテンツ · QR · イベント · 広告 · 権限",
    workspaceSetup:
      "編集機能にはSupabaseと確認済みの権限が必要です。サンプルの指標や記録は表示しません。",
    slogan: "遺産に触れ · 地域の価値をつなぐ",
    heroKicker: "生きた遺産 · 地域文化",
    navLabel: "メインメニュー",
    supabaseAuth: "Supabaseアカウント",
    guestMode: "ゲスト",
    protectedAccess: "データアクセスはSupabase RLSで制御されます。",
    installApp: "Chạm Việtをインストール",
    remove: "削除",
    increase: "増やす",
    decrease: "減らす",
    emptyPlan: "旅程に保存された場所はありません。",
    removePlan: "旅程から削除",
    newPasswordTitle: "新しいパスワードを設定",
    newPasswordDescription:
      "Chạm Việtアカウントの新しいパスワードを作成します。",
    newPassword: "新しいパスワード",
    confirmPassword: "パスワードを再入力",
    savePassword: "パスワードを更新",
    savingPassword: "保存中…",
    passwordMismatch: "パスワードが一致しません。",
    passwordUpdateFailed:
      "更新できませんでした。パスワード再設定リンクを開き直してください。",
  },
  zh: {
    locationUnverified: "位置待核实",
    mapDefaultArea: "地图显示坐标已核实的顺化地点",
    categoryAll: "全部",
    craftProducts: "手工艺",
    specialties: "特产",
    fashion: "服饰",
    samplePrice: "示例价格",
    sampleCatalog: "示例商品 · 卖家未核实",
    resetPassword: "重置密码",
    resetHelp: "输入邮箱以接收密码重置链接。",
    sendReset: "发送重置链接",
    forgotPassword: "忘记密码？",
    continueWithGoogle: "使用 Google 继续",
    continueWithFacebook: "使用 Facebook 继续",
    orDivider: "或",
    eventNotBookable: "活动日程尚未核实，暂不可报名。",
    businessIntro: "面向商店和活动组织者的管理门户。",
    adminIntro: "管理内容、合作伙伴和访问权限。",
    businessModules: "门店 · 商品 · 订单 · 二维码 · 推广",
    adminModules: "用户 · 遗产 · 内容 · 二维码 · 活动 · 广告 · 角色",
    workspaceSetup:
      "编辑功能需连接 Supabase 并配置已核实角色。不显示虚构指标或记录。",
    slogan: "触摸文化遗产 · 连接越南价值",
    heroKicker: "鲜活遗产 · 地方文化",
    navLabel: "主导航",
    supabaseAuth: "Supabase 账户",
    guestMode: "访客",
    protectedAccess: "数据访问由 Supabase RLS 控制。",
    installApp: "安装 Chạm Việt",
    remove: "移除",
    increase: "增加",
    decrease: "减少",
    emptyPlan: "行程中还没有保存地点。",
    removePlan: "从行程中移除",
    newPasswordTitle: "设置新密码",
    newPasswordDescription: "为您的 Chạm Việt 账户创建新密码。",
    newPassword: "新密码",
    confirmPassword: "确认密码",
    savePassword: "更新密码",
    savingPassword: "正在保存…",
    passwordMismatch: "两次输入的密码不一致。",
    passwordUpdateFailed: "无法更新密码，请重新打开密码重置链接。",
  },
};
const specialTranslations: Record<Locale, Record<string, string>> = {
  vi: {
    searchRadius: "Bán kính",
    regionLabel: "Vùng",
    provinceLabel: "Tỉnh/Thành phố",
    allRegions: "Tất cả 6 vùng",
    allProvinces: "Tất cả 34 tỉnh/thành",
    legacyNamesLabel: "Tên cũ tìm kiếm",
    searchWithLegacy: "Tìm điểm đến, tỉnh hiện hành hoặc tên tỉnh cũ (vd: Thừa Thiên Huế, Quảng Nam)...",
    provincesDirectory: "34 Tỉnh/Thành & 6 Vùng",
    provincesDirectorySub: "Danh mục đơn vị hành chính sau sắp xếp năm 2025 và các hồ sơ đã xác minh.",
    approvedCountSuffix: "điểm đến đã duyệt",
    noApprovedInProvince: "Chưa có hồ sơ công khai đã duyệt tại địa phương này (các hồ sơ khởi tạo đang chờ xác minh).",
    notUpdated: "Chưa cập nhật",
    websiteLabel: "Trang web chính thức",
    phoneLabel: "Điện thoại",
    experiencesLabel: "Trải nghiệm gợi ý",
    nearbyShopsLabel: "Cửa hàng gần đó",
    nearbyEventsLabel: "Sự kiện gần đó",
    coordsVerifiedBadge: "Tọa độ đã xác minh",
    coordsPendingBadge: "Chưa cập nhật tọa độ",
    translationPendingNotice: "Bản dịch cho ngôn ngữ này đang chờ biên tập/duyệt — đang hiển thị nội dung tiếng Việt gốc.",
    draftStatusLabel: "Đang cập nhật/Chờ xác minh",
    manualLocationTitle: "Chọn tỉnh/thành & địa điểm thủ công",
    manualLocationSub: "Dùng khi chưa cấp quyền GPS hoặc khi muốn xem trước điểm đến theo tỉnh/thành.",
    manualLocationActive: "Đang xem theo tỉnh/thành đã chọn thủ công",
    clearManualLocation: "Xóa chọn thủ công",
    nature: "Thiên nhiên",
    cultureCommunity: "Văn hóa & Cộng đồng",
    adminDestinationsTitle: "Quản lý hồ sơ điểm đến (34 tỉnh/thành)",
    adminDestinationsSub: "Thêm, sửa, duyệt công khai, tải ảnh có bản quyền, nhập tọa độ xác minh và quản lý bản dịch EN/KO/JA/ZH-CN.",
  },
  en: {
    searchRadius: "Radius",
    regionLabel: "Region",
    provinceLabel: "Province/City",
    allRegions: "All 6 regions",
    allProvinces: "All 34 provinces/cities",
    legacyNamesLabel: "Legacy names for search",
    searchWithLegacy: "Search destinations, current or legacy province names (e.g. Quảng Nam, Kiên Giang)...",
    provincesDirectory: "34 Provinces & 6 Regions",
    provincesDirectorySub: "Administrative units after the 2025 reorganization and verified destination profiles.",
    approvedCountSuffix: "approved destinations",
    noApprovedInProvince: "No approved public profiles yet in this province (seeded profiles are awaiting local verification).",
    notUpdated: "Not updated yet",
    websiteLabel: "Official website",
    phoneLabel: "Phone",
    experiencesLabel: "Suggested experiences",
    nearbyShopsLabel: "Nearby shops",
    nearbyEventsLabel: "Nearby events",
    coordsVerifiedBadge: "Verified coordinates",
    coordsPendingBadge: "Coordinates not updated",
    translationPendingNotice: "Translation for this language is pending review — showing original Vietnamese content.",
    draftStatusLabel: "Updating / Pending verification",
    manualLocationTitle: "Select province & place manually",
    manualLocationSub: "Available when GPS permission is denied or when browsing by province.",
    manualLocationActive: "Browsing selected province manually",
    clearManualLocation: "Clear manual selection",
    nature: "Nature",
    cultureCommunity: "Culture & Community",
    adminDestinationsTitle: "Destination profiles administration (34 units)",
    adminDestinationsSub: "Add, edit, approve profiles, upload copyrighted photos, set verified coordinates and manage EN/KO/JA/ZH-CN translations.",
  },
  ko: {
    searchRadius: "검색 반경",
    regionLabel: "권역",
    provinceLabel: "성/시",
    allRegions: "전체 6개 권역",
    allProvinces: "전체 34개 성/시",
    legacyNamesLabel: "구 행정구역 검색명",
    searchWithLegacy: "목적지, 현행 또는 구 성/시 이름으로 검색...",
    provincesDirectory: "34개 성/시 및 6개 권역",
    provincesDirectorySub: "행정구역 개편 이후 단위 및 검증된 목적지 프로필.",
    approvedCountSuffix: "승인된 목적지",
    noApprovedInProvince: "이 지역에 승인된 공개 프로필이 아직 없습니다(현지 확인 대기 중).",
    notUpdated: "미업데이트",
    websiteLabel: "공식 웹사이트",
    phoneLabel: "전화번호",
    experiencesLabel: "추천 체험",
    nearbyShopsLabel: "주변 상점",
    nearbyEventsLabel: "주변 행사",
    coordsVerifiedBadge: "좌표 확인됨",
    coordsPendingBadge: "좌표 미업데이트",
    translationPendingNotice: "이 언어 번역은 검수 대기 중입니다 — 베트남어 원문을 표시합니다.",
    draftStatusLabel: "업데이트 중/확인 대기",
    manualLocationTitle: "성/시 및 장소 수동 선택",
    manualLocationSub: "GPS 권한이 거부되었거나 지역별로 직접 탐색할 때 사용합니다.",
    manualLocationActive: "수동 선택한 지역 보기 중",
    clearManualLocation: "수동 선택 해제",
    nature: "자연",
    cultureCommunity: "문화 및 커뮤니티",
    adminDestinationsTitle: "목적지 프로필 관리 (34개 행정구역)",
    adminDestinationsSub: "프로필 추가/수정/승인, 저작권 사진 업로드, 검증 좌표 입력 및 번역 관리.",
  },
  ja: {
    searchRadius: "検索範囲",
    regionLabel: "地域",
    provinceLabel: "省・市",
    allRegions: "全6地域",
    allProvinces: "全34省・市",
    legacyNamesLabel: "旧行政区画検索名",
    searchWithLegacy: "スポット、現行または旧省名で検索...",
    provincesDirectory: "34省・市と6地域",
    provincesDirectorySub: "2025年再編後の行政単位と確認済みスポット。",
    approvedCountSuffix: "件の承認済みスポット",
    noApprovedInProvince: "この地域には承認済みの公開プロフィールがまだありません（現地確認待ち）。",
    notUpdated: "未更新",
    websiteLabel: "公式サイト",
    phoneLabel: "電話番号",
    experiencesLabel: "おすすめ体験",
    nearbyShopsLabel: "周辺の店舗",
    nearbyEventsLabel: "周辺のイベント",
    coordsVerifiedBadge: "座標確認済み",
    coordsPendingBadge: "座標未更新",
    translationPendingNotice: "この言語の翻訳は承認待ちです — ベトナム語原文を表示しています。",
    draftStatusLabel: "更新中/確認待ち",
    manualLocationTitle: "省・市と場所を手動選択",
    manualLocationSub: "GPSが拒否された場合や、手動で地域を選ぶ際に使用できます。",
    manualLocationActive: "手動選択した地域を表示中",
    clearManualLocation: "手動選択を解除",
    nature: "自然",
    cultureCommunity: "文化・コミュニティ",
    adminDestinationsTitle: "スポットプロフィール管理（34行政単位）",
    adminDestinationsSub: "追加・編集・承認、著作権画像のアップロード、確認済み座標入力、翻訳管理。",
  },
  zh: {
    searchRadius: "搜索半径",
    regionLabel: "区域",
    provinceLabel: "省/市",
    allRegions: "全部 6 个区域",
    allProvinces: "全部 34 个省/市",
    legacyNamesLabel: "旧行政区划检索名",
    searchWithLegacy: "搜索目的地、现行或旧省市名称...",
    provincesDirectory: "34 省市与 6 大区域",
    provincesDirectorySub: "行政区划调整后的省市单位及已核实目的地档案。",
    approvedCountSuffix: "个已核准目的地",
    noApprovedInProvince: "该省市暂无已核准的公开档案（初始数据正在等待当地核实）。",
    notUpdated: "暂未更新",
    websiteLabel: "官方网站",
    phoneLabel: "联系电话",
    experiencesLabel: "推荐体验",
    nearbyShopsLabel: "周边商家",
    nearbyEventsLabel: "周边活动",
    coordsVerifiedBadge: "坐标已核实",
    coordsPendingBadge: "坐标暂未更新",
    translationPendingNotice: "该语言翻译正在等待审校批准 — 当前显示越南语原文。",
    draftStatusLabel: "更新中/待核实",
    manualLocationTitle: "手动选择省市与地点",
    manualLocationSub: "当拒绝 GPS 定位或按地区手动浏览时可使用。",
    manualLocationActive: "正在按手动选择的省市浏览",
    clearManualLocation: "清除手动选择",
    nature: "自然风光",
    cultureCommunity: "文化与社区",
    adminDestinationsTitle: "目的地档案管理（34 个省市）",
    adminDestinationsSub: "新增/编辑/审核档案、上传版权图片、录入核实坐标及管理多语种翻译。",
  },
};

export function localeToTranslationTarget(locale: Locale): "en" | "ko" | "ja" | "zh-CN" | null {
  if (locale === "vi") return null;
  if (locale === "zh") return "zh-CN";
  return locale;
}

export function resolveDestinationField(
  locale: Locale,
  profile: {
    id: string;
    name: string;
    short_description: string;
    story: string | null;
    address_text: string | null;
    translations?: Record<
      "en" | "ko" | "ja" | "zh-CN",
      {
        status: string;
        name: string | null;
        short_description: string | null;
        story: string | null;
        address_text: string | null;
      }
    >;
  },
  field: "name" | "description" | "story" | "address",
): { text: string | null; pending: boolean } {
  const viText =
    field === "name"
      ? profile.name
      : field === "description"
        ? profile.short_description
        : field === "story"
          ? profile.story
          : profile.address_text;

  if (locale === "vi") {
    return { text: viText, pending: false };
  }

  const targetKey = localeToTranslationTarget(locale);
  if (!targetKey) return { text: viText, pending: false };

  const entry = profile.translations?.[targetKey];
  if (!entry || entry.status !== "approved") {
    return { text: viText, pending: true };
  }

  // Prefer verified curated Hue translations if present in static content map
  const curated = content[locale]?.[profile.id];
  if (curated) {
    if (field === "description" && curated.description)
      return { text: curated.description, pending: false };
    if (field === "story" && curated.story)
      return { text: curated.story, pending: false };
    if (field === "address" && curated.address)
      return { text: curated.address, pending: false };
  }

  const translated =
    field === "name"
      ? entry.name
      : field === "description"
        ? entry.short_description
        : field === "story"
          ? entry.story
          : entry.address_text;

  return {
    text: translated ?? viText,
    pending: !translated && field !== "story" && field !== "address",
  };
}
export const t = (locale: Locale, key: string) =>
  words[locale][key] ??
  extras[locale][key] ??
  specialTranslations[locale][key] ??
  words.en[key] ??
  extras.en[key] ??
  specialTranslations.en[key] ??
  key;
