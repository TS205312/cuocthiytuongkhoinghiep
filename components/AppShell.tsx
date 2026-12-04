"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  MapPin,
  Search,
  Home,
  Compass,
  Map as MapIcon,
  CalendarDays,
  UserRound,
  ShoppingBag,
  Heart,
  ArrowUpRight,
  ChevronRight,
  LocateFixed,
  QrCode,
  Share2,
  Languages,
  Plus,
  Minus,
  Trash2,
  X,
  Store,
  LayoutDashboard,
  Navigation,
  Sparkles,
  Clock3,
  Ticket,
  Download,
  LogOut,
  ExternalLink,
  ClipboardList,
  Globe,
  Phone,
  Building2,
} from "lucide-react";
import AdminDestinationsPanel from "@/components/AdminDestinationsPanel";
import {
  administrativeUnits as initialAdministrativeUnits,
  categories,
  destinationProfiles as initialDestinationProfiles,
  events,
  eventStatus,
  eventWhen,
  filterAdministrativeUnits,
  filterDestinations,
  formatVnd,
  regions as initialRegions,
  type AdministrativeUnit,
  type DestinationProfile,
  type EventItem,
  type Product,
} from "@/lib/data";
import { distanceKm } from "@/lib/geo";
import {
  detectedLocale,
  eventText,
  languageFlags,
  languageNames,
  productText,
  resolveDestinationField,
  t,
  type Locale,
} from "@/lib/i18n";

const MapPanel = dynamic(() => import("@/components/MapPanel"), {
  ssr: false,
  loading: () => <div className="map-box empty-state">Loading map…</div>,
});
type Page =
  | "home"
  | "explore"
  | "map"
  | "events"
  | "market"
  | "account"
  | "login"
  | "business"
  | "admin";
type CartItem = { id: string; quantity: number };
type Session = {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
} | null;
type SellerProduct = {
  id: string;
  name: string;
  price_vnd: number;
  stock_count: number;
  status: string;
  description: string | null;
  origin: string | null;
};
type SellerStore = {
  id: string;
  name: string;
  slug: string;
  status: string;
  products: SellerProduct[];
};
type SellerBusiness = {
  id: string;
  legal_name: string;
  display_name: string;
  verification_state: string;
  stores: SellerStore[];
};
type SellerOrder = {
  id: string;
  order_id: string;
  state: string;
  subtotal_vnd: number;
  created_at: string;
  orders: {
    shipping_address: { name?: string; phone?: string; address?: string };
    state: string;
  };
  stores: { name: string };
};
type CustomerOrder = {
  id: string;
  state: string;
  total_vnd: number;
  created_at: string;
  expires_at: string;
  order_items: {
    id: string;
    product_name_snapshot: string;
    unit_price_vnd: number;
    quantity: number;
  }[];
  payments: { provider: string; status: string }[];
  store_orders: {
    id: string;
    state: string;
    subtotal_vnd: number;
    stores: { name: string };
  }[];
};
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};
function normalizePersisted<T>(key: string, value: unknown, initial: T): T {
  if (key === "cv-locale")
    return (
      ["vi", "en", "ko", "ja", "zh"].includes(String(value)) ? value : initial
    ) as T;
  if (key === "cv-favorites" || key === "cv-itinerary") {
    if (!Array.isArray(value)) return initial;
    const validIds = new Set(initialDestinationProfiles.map((place) => place.id));
    return [
      ...new Set(
        value.filter(
          (id): id is string => typeof id === "string" && validIds.has(id),
        ),
      ),
    ] as T;
  }
  if (key === "cv-cart") {
    if (!Array.isArray(value)) return initial;
    const valid = value.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const { id, quantity } = item as { id?: unknown; quantity?: unknown };
      if (
        typeof id !== "string" ||
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        quantity < 1
      )
        return [];
      return [{ id, quantity: Math.min(Number(quantity), 99) }];
    });
    return valid as T;
  }
  return value as T;
}
function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  // Hydrate browser-owned storage after SSR mount to avoid hydration mismatches.
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const saved = localStorage.getItem(key);
        if (saved)
          setValue(normalizePersisted<T>(key, JSON.parse(saved), initial));
      } catch {}
      setReady(true);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {}
    }
  }, [key, value, ready]);
  return [value, setValue, ready] as const;
}

export default function AppShell() {
  const [page, setPage] = useState<Page>("home"),
    [query, setQuery] = useState(""),
    [exploreFilter, setExploreFilter] = useState("Tất cả"),
    [regionFilter, setRegionFilter] = useState("Tất cả"),
    [provinceFilter, setProvinceFilter] = useState("all"),
    [manualProvinceId, setManualProvinceId] = useState("all"),
    [manualPlaceId, setManualPlaceId] = useState(""),
    [showDirectory, setShowDirectory] = useState(false),
    [marketFilter, setMarketFilter] = useState("all"),
    [radiusKm, setRadiusKm] = useState(10),
    [locale, setLocale] = usePersisted<Locale>("cv-locale", "vi"),
    [favorites, setFavorites] = usePersisted<string[]>("cv-favorites", []),
    [itinerary, setItinerary] = usePersisted<string[]>("cv-itinerary", []),
    [cart, setCart, cartStorageReady] = usePersisted<CartItem[]>("cv-cart", []),
    [allUnits, setAllUnits] = useState<AdministrativeUnit[]>(
      initialAdministrativeUnits,
    ),
    [allDestinations, setAllDestinations] = useState<DestinationProfile[]>(
      initialDestinationProfiles,
    ),
    [marketProducts, setMarketProducts] = useState<Product[]>([]),
    [marketConfigured, setMarketConfigured] = useState(false),
    [cartOwner, setCartOwner] = useState<string | null>(null),
    [shippingAddress, setShippingAddress] = useState({
      name: "",
      phone: "",
      address: "",
    }),
    [selected, setSelected] = useState<DestinationProfile | null>(null),
    [selectedEvent, setSelectedEvent] = useState<
      (typeof events)[number] | null
    >(null),
    [officialEvents, setOfficialEvents] = useState<EventItem[]>(events),
    [eventsFeedStatus, setEventsFeedStatus] = useState<"idle" | "loading" | "ready" | "unavailable">("idle"),
    [eventsFeedScope, setEventsFeedScope] = useState<"local" | "year">("local"),
    [eventsFeedYear, setEventsFeedYear] = useState<number | null>(null),
    [allCalendarEvents, setAllCalendarEvents] = useState<EventItem[]>([]),
    [allCalendarStatus, setAllCalendarStatus] = useState<"idle" | "loading" | "ready" | "unavailable">("idle"),
    [modal, setModal] = useState<"cart" | "qr" | null>(null),
    [qrPlace, setQrPlace] = useState<DestinationProfile | null>(null),
    [langOpen, setLangOpen] = useState(false),
    [toastMsg, setToastMsg] = useState(""),
    [position, setPosition] = useState<[number, number] | null>(null),
    [locating, setLocating] = useState(false),
    [locationDenied, setLocationDenied] = useState(false),
    [manualPickerOpen, setManualPickerOpen] = useState(false),
    [session, setSession] = useState<Session>(null),
    [roles, setRoles] = useState<string[]>([]),
    [authBusy, setAuthBusy] = useState(false),
    [authError, setAuthError] = useState(""),
    [authMessage, setAuthMessage] = useState(""),
    [authReady, setAuthReady] = useState(false),
    [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
      null,
    );
  const [sellerBusinesses, setSellerBusinesses] = useState<SellerBusiness[]>(
      [],
    ),
    [sellerOrders, setSellerOrders] = useState<SellerOrder[]>([]),
    [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]),
    [sellerForm, setSellerForm] = useState({
      legalName: "",
      displayName: "",
      storeName: "",
      slug: "",
      contactEmail: "",
    }),
    [sellerProductForm, setSellerProductForm] = useState({
      name: "",
      slug: "",
      priceVnd: "",
      stockCount: "",
      origin: "",
      description: "",
    }),
    [adminQueue, setAdminQueue] = useState<
      Record<
        string,
        {
          id: string;
          name?: string;
          display_name?: string;
          legal_name?: string;
        }[]
      >
    >({});
  const tr = useCallback((key: string) => t(locale, key), [locale]);
  useEffect(() => {
    fetch("/api/marketplace/catalog")
      .then((r) => r.json())
      .then((d) => {
        setMarketConfigured(Boolean(d.configured));
        setMarketProducts(Array.isArray(d.products) ? d.products : []);
      })
      .catch(() => {
        setMarketConfigured(false);
        setMarketProducts([]);
      });
    fetch("/api/destinations")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.allAdministrativeUnits) && d.allAdministrativeUnits.length) {
          setAllUnits(d.allAdministrativeUnits);
        }
        if (d.configured && Array.isArray(d.destinations) && d.destinations.length) {
          setAllDestinations(d.destinations);
        }
      })
      .catch(() => {});
  }, []);
  const currentUserId = session?.id;
  useEffect(() => {
    if (!cartStorageReady || !currentUserId || cartOwner === currentUserId)
      return;
    let active = true;
    const localCart = cart;
    (async () => {
      try {
        const response = await fetch("/api/cart"),
          data = await response.json();
        if (!response.ok) throw new Error();
        const saved: CartItem[] = Array.isArray(data.items) ? data.items : [];
        if (saved.length) setCart(saved);
        else if (localCart.length) {
          const sync = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: localCart }),
          });
          if (!sync.ok) throw new Error();
        }
        if (active) setCartOwner(currentUserId);
      } catch {
        if (active) setCartOwner(null);
      }
    })();
    return () => {
      active = false;
    };
  }, [cart, cartOwner, cartStorageReady, currentUserId, setCart]);
  useEffect(() => {
    if (!currentUserId || cartOwner !== currentUserId || !cartStorageReady)
      return;
    fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cart }),
    }).catch(() => {});
  }, [cart, cartOwner, cartStorageReady, currentUserId]);
  useEffect(() => {
    if (!session) return;
    if (page === "business") {
      Promise.all([
        fetch("/api/merchant").then((r) => r.json()),
        fetch("/api/merchant/orders").then((r) => r.json()),
      ])
        .then(([businesses, orders]) => {
          setSellerBusinesses(businesses.businesses ?? []);
          setSellerOrders(orders.orders ?? []);
        })
        .catch(() => {});
    }
    if (page === "account") {
      fetch("/api/orders")
        .then((r) => r.json())
        .then((d) => setCustomerOrders(d.orders ?? []))
        .catch(() => {});
    }
    if (page === "admin" && roles.includes("admin")) {
      fetch("/api/admin/marketplace")
        .then((r) => r.json())
        .then(setAdminQueue)
        .catch(() => {});
    }
  }, [page, session, roles]);
  const tell = useCallback((message: string) => {
    setToastMsg(message);
    window.setTimeout(() => setToastMsg(""), 2400);
  }, []);
  useEffect(() => {
    const url = new URL(window.location.href),
      payment = url.searchParams.get("payment");
    if (!payment) return;
    const message =
      payment === "processing"
        ? "Payment returned from VNPay. Waiting for the verified IPN to update your order."
        : "VNPay payment was not confirmed.";
    requestAnimationFrame(() => {
      setToastMsg(message);
      window.setTimeout(() => setToastMsg(""), 3000);
      if (payment === "processing") setCart([]);
    });
    url.searchParams.delete("payment");
    url.searchParams.delete("ref");
    window.history.replaceState({}, "", url.toString());
  }, [setCart]);
  useEffect(() => {
    if (typeof window === "undefined") return;
    let savedLocale: string | null = null;
    try {
      savedLocale = localStorage.getItem("cv-locale");
    } catch {}
    if (!savedLocale) requestAnimationFrame(() => setLocale(detectedLocale()));
    const url = new URL(window.location.href);
    const pid = url.searchParams.get("place");
    if (pid) {
      const place = initialDestinationProfiles.find(
        (p) => (p.id === pid || p.seed_id === pid || p.slug === pid) && p.data_status === "approved",
      );
      if (place) requestAnimationFrame(() => setSelected(place));
    }
    const prov = url.searchParams.get("province");
    if (prov && initialAdministrativeUnits.some((u) => u.id === prov)) {
      requestAnimationFrame(() => {
        setProvinceFilter(prov);
        setPage("explore");
      });
    }
    fetch("/api/auth", { method: "GET" })
      .then((r) => r.json())
      .then(async (d) => {
        setSession(d.user ?? null);
        if (d.user) {
          const roleResponse = await fetch("/api/roles");
          const roleData = await roleResponse
            .json()
            .catch(() => ({ roles: [] }));
          setRoles(roleData.roles ?? []);
        }
        setAuthReady(true);
      })
      .catch(() => setAuthReady(true));
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    const before = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", before);
    return () => window.removeEventListener("beforeinstallprompt", before);
  }, [setLocale]);
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = `${tr("discover")} — CHẠM VIỆT`;
  }, [locale, tr]);
  const approvedDestinations = useMemo(
    () => allDestinations.filter((p) => p.data_status === "approved"),
    [allDestinations],
  );
  const availableRegions = useMemo(
    () =>
      allUnits.length
        ? [...new Set(allUnits.map((u) => u.region))]
        : initialRegions,
    [allUnits],
  );
  const filteredUnits = useMemo(
    () =>
      filterAdministrativeUnits(allUnits, {
        region: regionFilter,
        query,
      }),
    [allUnits, regionFilter, query],
  );
  const savedPlaces = useMemo(
    () => approvedDestinations.filter((p) => favorites.includes(p.id)),
    [approvedDestinations, favorites],
  );
  const visiblePlaces = useMemo(() => {
    const base = filterDestinations(approvedDestinations, allUnits, {
      region: regionFilter,
      provinceId: provinceFilter,
      category: exploreFilter,
      query,
      includeDrafts: false,
    });
    return base;
  }, [approvedDestinations, allUnits, regionFilter, provinceFilter, exploreFilter, query]);
  const cartProducts = cart
    .map((item) => ({
      product: marketProducts.find((p) => p.id === item.id)!,
      quantity: item.quantity,
    }))
    .filter((x) => x.product);
  const subtotal = cartProducts.reduce(
      (sum, x) => sum + x.product.price * x.quantity,
      0,
    ),
    cartCount = cart.reduce((n, x) => n + x.quantity, 0);
  const sortedNearby = useMemo(() => {
    if (position) {
      return filterDestinations(approvedDestinations, allUnits, {
        center: position,
        radiusKm,
        includeDrafts: false,
      });
    }
    if (manualProvinceId !== "all") {
      return filterDestinations(approvedDestinations, allUnits, {
        provinceId: manualProvinceId,
        includeDrafts: false,
      });
    }
    return approvedDestinations.filter(
      (p) =>
        p.coordinates_status === "verified" &&
        p.latitude !== null &&
        p.longitude !== null,
    );
  }, [approvedDestinations, allUnits, position, radiusKm, manualProvinceId]);
  const eventProvinceId = useMemo(() => {
    if (manualProvinceId !== "all") return manualProvinceId;
    if (!position) return null;
    const nearest = approvedDestinations
      .filter(
        (place) =>
          place.coordinates_status === "verified" &&
          place.latitude !== null &&
          place.longitude !== null,
      )
      .map((place) => ({
        provinceId: place.province_id,
        distance: distanceKm(position, [place.latitude!, place.longitude!]),
      }))
      .sort((a, b) => a.distance - b.distance)[0];
    return nearest && nearest.distance <= 100 ? nearest.provinceId : null;
  }, [approvedDestinations, manualProvinceId, position]);
  const nearbyEvents = useMemo(
    () =>
      eventProvinceId
        ? (eventsFeedScope === "year"
            ? officialEvents
            : officialEvents.filter(
            (event) =>
              event.province_id === eventProvinceId &&
              eventStatus(event) !== "ended",
          ))
        : [],
    [eventProvinceId, eventsFeedScope, officialEvents],
  );
  const nearDateEvents = useMemo(() => {
    const now = Date.now();
    return allCalendarEvents
      .sort((a, b) => {
        const distance = (event: EventItem) => {
          const start = new Date(event.start).getTime();
          const end = new Date(event.end).getTime();
          return now < start ? start - now : now > end ? now - end : 0;
        };
        return distance(a) - distance(b);
      })
      .slice(0, 4);
  }, [allCalendarEvents]);
  useEffect(() => {
    if (!eventProvinceId) {
      setOfficialEvents([]);
      setEventsFeedStatus("idle");
      setEventsFeedScope("local");
      setEventsFeedYear(null);
      return;
    }
    let active = true;
    setOfficialEvents([]);
    setEventsFeedStatus("loading");
    setEventsFeedScope("local");
    fetch(`/api/events?provinceId=${encodeURIComponent(eventProvinceId)}`, { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load official events");
        return response.json();
      })
      .then((data) => {
        if (active && Array.isArray(data?.events)) {
          setOfficialEvents(data.events as EventItem[]);
          setEventsFeedScope(data.scope === "year" ? "year" : "local");
          setEventsFeedYear(typeof data.year === "number" ? data.year : null);
          setEventsFeedStatus(data.sourceMode === "unavailable" ? "unavailable" : "ready");
        }
      })
      .catch(() => {
        if (active) setEventsFeedStatus("unavailable");
      });
    return () => {
      active = false;
    };
  }, [eventProvinceId]);
  useEffect(() => {
    if (page !== "home" && page !== "events") return;
    let active = true;
    setAllCalendarEvents([]);
    setAllCalendarStatus("loading");
    fetch("/api/events", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Could not load the Vietnam Tourism calendar");
        return response.json();
      })
      .then((data) => {
        if (!active || !Array.isArray(data?.events)) return;
        setAllCalendarEvents(data.events as EventItem[]);
        setAllCalendarStatus(data.sourceMode === "unavailable" ? "unavailable" : "ready");
      })
      .catch(() => {
        if (active) setAllCalendarStatus("unavailable");
      });
    return () => {
      active = false;
    };
  }, [page]);
  const mapPlaces = useMemo(() => {
    return sortedNearby.filter(
      (p) =>
        p.coordinates_status === "verified" &&
        p.latitude !== null &&
        p.longitude !== null,
    );
  }, [sortedNearby]);
  const manualCenterOverride = useMemo<[number, number] | null>(() => {
    if (position) return null;
    if (manualPlaceId) {
      const target = approvedDestinations.find(
        (p) =>
          p.id === manualPlaceId &&
          p.coordinates_status === "verified" &&
          p.latitude !== null &&
          p.longitude !== null,
      );
      if (target) return [target.latitude!, target.longitude!];
    }
    if (manualProvinceId !== "all") {
      const firstInProvince = mapPlaces.find(
        (p) => p.province_id === manualProvinceId,
      );
      if (firstInProvince)
        return [firstInProvince.latitude!, firstInProvince.longitude!];
    }
    return null;
  }, [position, manualPlaceId, manualProvinceId, approvedDestinations, mapPlaces]);
  const itineraryPlaces = useMemo(
    () => approvedDestinations.filter((p) => itinerary.includes(p.id)),
    [approvedDestinations, itinerary],
  );
  function go(p: Page, keepQuery = false) {
    setPage(p);
    if (!keepQuery) setQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function toggleFavorite(id: string) {
    const adding = !favorites.includes(id);
    setFavorites((v) => (adding ? [...v, id] : v.filter((x) => x !== id)));
    tell(adding ? tr("saved") : tr("removed"));
  }
  function addToCart(p: Product) {
    const current = cart.find((x) => x.id === p.id);
    if (p.stock !== null && current && current.quantity >= p.stock) {
      tell(tr("noStock"));
      return;
    }
    setCart((v) =>
      current
        ? v.map((x) => (x.id === p.id ? { ...x, quantity: x.quantity + 1 } : x))
        : [...v, { id: p.id, quantity: 1 }],
    );
    tell(`${p.name} · ${tr("addCart")}`);
  }
  function changeQuantity(id: string, delta: number) {
    setCart((v) =>
      v
        .map((x) =>
          x.id === id
            ? {
                ...x,
                quantity: Math.max(
                  0,
                  Math.min(
                    marketProducts.find((p) => p.id === id)?.stock ?? 99,
                    x.quantity + delta,
                  ),
                ),
              }
            : x,
        )
        .filter((x) => x.quantity > 0),
    );
  }
  function locate() {
    if (!navigator.geolocation) {
      setLocationDenied(true);
      setManualPickerOpen(true);
      tell(tr("locationDenied"));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setPosition([p.coords.latitude, p.coords.longitude]);
        setManualProvinceId("all");
        setManualPlaceId("");
        setLocationDenied(false);
        setLocating(false);
        tell(tr("locationFound"));
      },
      (error) => {
        setLocating(false);
        if (error.code === 1) {
          setLocationDenied(true);
          setManualPickerOpen(true);
        }
        tell(
          error.code === 1
            ? tr("locationPermissionDenied")
            : tr("locationDenied"),
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 },
    );
  }
  function distance(p: DestinationProfile) {
    if (
      p.coordinates_status !== "verified" ||
      p.latitude === null ||
      p.longitude === null
    )
      return tr("coordsPendingBadge");
    if (!position) return tr("distanceUnavailable");
    const d = distanceKm(position, [p.latitude, p.longitude]);
    return d < 1 ? `${Math.round(d * 1000)} m` : `${d.toFixed(1)} km`;
  }
  async function auth(
    action: "signin" | "signup" | "signout" | "reset",
    email?: string,
    password?: string,
  ) {
    setAuthBusy(true);
    setAuthError("");
    setAuthMessage("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 503) throw new Error(tr("authConfig"));
        throw new Error(data.error ?? tr("authConfig"));
      }
      setSession(data.user ?? null);
      if (action === "signout") {
        setRoles([]);
        setCart([]);
        setCartOwner(null);
      } else if (data.user) {
        const rr = await fetch("/api/roles");
        const rd = await rr.json().catch(() => ({ roles: [] }));
        setRoles(rd.roles ?? []);
      }
      setAuthMessage(data.message ?? "");
      if (action === "signout") {
        tell(tr("logout"));
        go("home");
      } else if (data.user) {
        tell(tr("signIn"));
        go("account");
      }
    } catch (e) {
      setAuthError(e instanceof Error ? e.message : tr("authConfig"));
    } finally {
      setAuthBusy(false);
    }
  }
  function togglePlan(id: string) {
    const add = !itinerary.includes(id);
    setItinerary((v) => (add ? [...v, id] : v.filter((x) => x !== id)));
    tell(add ? tr("planSaved") : tr("removed"));
  }
  async function checkout() {
    if (!session) {
      tell(tr("authRequired"));
      go("login");
      setModal(null);
      return;
    }
    if (
      !shippingAddress.name.trim() ||
      !shippingAddress.phone.trim() ||
      !shippingAddress.address.trim()
    ) {
      tell("Vui lòng nhập thông tin giao hàng.");
      return;
    }
    try {
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: cart, shippingAddress }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? tr("paymentUnavailable"));
      window.location.assign(d.redirectUrl);
    } catch (e) {
      tell(e instanceof Error ? e.message : tr("paymentUnavailable"));
    }
  }
  async function submitSeller(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/merchant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sellerForm),
    });
    const result = await response.json();
    if (!response.ok) {
      tell(result.error ?? "Seller application failed.");
      return;
    }
    tell("Seller application submitted.");
    setSellerBusinesses([]);
    fetch("/api/roles")
      .then((r) => r.json())
      .then((d) => setRoles(d.roles ?? []));
    fetch("/api/merchant")
      .then((r) => r.json())
      .then((d) => setSellerBusinesses(d.businesses ?? []));
  }
  async function submitSellerProduct(event: React.FormEvent, storeId: string) {
    event.preventDefault();
    const response = await fetch("/api/merchant/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...sellerProductForm,
        storeId,
        priceVnd: Number(sellerProductForm.priceVnd),
        stockCount: Number(sellerProductForm.stockCount),
      }),
    });
    const result = await response.json();
    if (!response.ok) {
      tell(result.error ?? "Could not save product.");
      return;
    }
    tell("Product submitted for review.");
    fetch("/api/merchant")
      .then((r) => r.json())
      .then((d) => setSellerBusinesses(d.businesses ?? []));
    setSellerProductForm({
      name: "",
      slug: "",
      priceVnd: "",
      stockCount: "",
      origin: "",
      description: "",
    });
  }
  async function adjustInventory(product: SellerProduct, stockCount: number) {
    const response = await fetch("/api/merchant/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: product.id, stockCount }),
    });
    if (!response.ok) {
      tell("Inventory could not be updated.");
      return;
    }
    fetch("/api/merchant")
      .then((r) => r.json())
      .then((d) => setSellerBusinesses(d.businesses ?? []));
  }
  async function setSellerOrderState(
    order: SellerOrder,
    state: "processing" | "shipped" | "delivered",
  ) {
    const response = await fetch("/api/merchant/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storeOrderId: order.id, state }),
    });
    if (!response.ok) {
      tell("Order status could not be updated.");
      return;
    }
    setSellerOrders((v) =>
      v.map((x) => (x.id === order.id ? { ...x, state } : x)),
    );
  }
  async function cancelCustomerOrder(orderId: string) {
    const response = await fetch("/api/orders", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    });
    if (!response.ok) {
      tell("Only a pending payment can be cancelled.");
      return;
    }
    setCustomerOrders((v) =>
      v.map((o) => (o.id === orderId ? { ...o, state: "cancelled" } : o)),
    );
    tell("Order cancelled; reserved stock has been released.");
  }
  async function reviewListing(
    kind: "business" | "store" | "product",
    id: string,
    approved: boolean,
  ) {
    const response = await fetch("/api/admin/marketplace", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id, approved }),
    });
    if (!response.ok) {
      tell("Review failed. Check that parent listings are approved.");
      return;
    }
    tell(approved ? "Listing approved." : "Listing rejected.");
    fetch("/api/admin/marketplace")
      .then((r) => r.json())
      .then(setAdminQueue);
  }
  async function share(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      tell(tr("copied"));
    } catch {
      if (navigator.share) {
        try {
          await navigator.share({ url });
        } catch {}
      } else {
        window.prompt(tr("copy"), url);
      }
    }
  }
  const pageContent = () => {
    if (page === "home")
      return (
        <>
          <section className="hero">
            <div className="hero-content">
              <span className="kicker">{tr("heroKicker")}</span>
              <h1>{tr("discover")}</h1>
              <p className="hero-copy">{tr("discoverSub")}</p>
              <div className="pill-row">
                <button className="location-chip" onClick={locate}>
                  <MapPin size={13} />{" "}
                  {position
                    ? tr("locationFound")
                    : locating
                      ? "…"
                      : tr("enableLocation")}
                </button>
                <span className="glass-chip">
                  {position
                    ? `${sortedNearby.length} ${tr("nearby")}`
                    : manualProvinceId !== "all"
                      ? allUnits.find((u) => u.id === manualProvinceId)?.name ??
                        "Việt Nam"
                      : `${allUnits.length} Tỉnh/Thành · Việt Nam`}
                </span>
              </div>
            </div>
          </section>
          <div className="hero-search">
            <div className="search-bar">
              <Search size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && go("explore", true)}
                placeholder={tr("search")}
              />
              <button
                className="search-button"
                onClick={() => go("explore", true)}
                aria-label={tr("explore")}
              >
                <ArrowUpRight size={17} />
              </button>
            </div>
          </div>
          <section className="content section">
            <div className="section-head">
              <div>
                <h2 className="section-title">{tr("categories")}</h2>
                <p className="section-subtitle">{tr("discoverSub")}</p>
              </div>
            </div>
            <div className="category-grid">
              {categories.map((c) => (
                <button
                  key={c.id}
                  className="category-card"
                  onClick={() => {
                    if (c.id === "Cửa hàng") {
                      setMarketFilter("all");
                      go("market");
                    } else if (c.id === "Lễ hội" || c.id === "Triển lãm")
                      go("events");
                    else {
                      setExploreFilter(c.id);
                      go("explore");
                    }
                  }}
                >
                  <span className="category-emoji">{c.icon}</span>
                  <span className="category-name">
                    {categoryName(c.id, tr)}
                  </span>
                  <span className="category-note">
                    {categoryNote(c.id, locale)}
                  </span>
                </button>
              ))}
            </div>
          </section>
          <section className="content section">
            <div className="section-head">
              <div>
                <h2 className="section-title">{tr("provincesDirectory")}</h2>
                <p className="section-subtitle">
                  {tr("provincesDirectorySub")}
                </p>
              </div>
              <button
                className="link-button"
                onClick={() => {
                  setShowDirectory(true);
                  go("explore");
                }}
              >
                {tr("seeAll")} <ChevronRight size={13} />
              </button>
            </div>
            <div className="filter-row" style={{ padding: "2px 0 4px" }}>
              {availableRegions.map((reg) => (
                <button
                  key={reg}
                  className="filter-chip"
                  onClick={() => {
                    setRegionFilter(reg);
                    setProvinceFilter("all");
                    setShowDirectory(true);
                    go("explore");
                  }}
                >
                  {reg}
                </button>
              ))}
            </div>
          </section>
          <section className="content section">
            <div className="feature-banner">
              <span className="tag gold">
                <Sparkles size={10} /> {tr("featured")}
              </span>
              <h3>
                {tr("featureTitle1")}
                <br />
                {tr("featureTitle2")}
              </h3>
              <p>{tr("featureDesc")}</p>
              <button
                className="btn-secondary"
                onClick={() =>
                  setSelected(approvedDestinations[0] ?? null)
                }
              >
                {tr("details")} <ChevronRight size={14} />
              </button>
            </div>
          </section>
          <section className="content section">
            <div className="section-head">
              <div>
                <h2 className="section-title">{tr("nearby")}</h2>
                <p className="section-subtitle">
                  {position ? tr("locationFound") : tr("location")}
                </p>
              </div>
              <button className="link-button" onClick={() => go("map")}>
                {tr("seeAll")} <ChevronRight size={13} />
              </button>
            </div>
            <div className="scroll-row">
              {sortedNearby.slice(0, 4).map((p) => (
                <PlaceCard
                  key={p.id}
                  p={p}
                  locale={locale}
                  onOpen={() => setSelected(p)}
                  onFavorite={() => toggleFavorite(p.id)}
                  favorite={favorites.includes(p.id)}
                  distance={distance(p)}
                  t={tr}
                />
              ))}
            </div>
          </section>
          <section className="content section">
            <div className="section-head">
              <div>
                <h2 className="section-title">{tr("products")}</h2>
                <p className="section-subtitle">{tr("marketSub")}</p>
              </div>
              <button className="link-button" onClick={() => go("market")}>
                {tr("seeAll")} <ChevronRight size={13} />
              </button>
            </div>
            <div className="scroll-row">
              {marketProducts.slice(0, 3).map((p) => (
                <ProductCard
                  key={p.id}
                  p={p}
                  locale={locale}
                  onAdd={() => addToCart(p)}
                  t={tr}
                  enabled={marketConfigured}
                />
              ))}
            </div>
          </section>
          <section className="content section">
            <div className="section-head">
              <div>
                <h2 className="section-title">{tr("upcomingEventsTitle")}</h2>
                <p className="section-subtitle">{tr("upcomingEventsSub")}</p>
              </div>
              <button className="link-button" onClick={() => go("events")}>
                {tr("seeAll")} <ChevronRight size={13} />
              </button>
            </div>
            <EventList
              items={nearDateEvents}
              emptyText={
                allCalendarStatus === "loading"
                  ? tr("loadingEvents")
                  : allCalendarStatus === "unavailable"
                    ? tr("officialEventsUnavailable")
                    : tr("noUpcomingEvents")
              }
              displayMode="all"
              locale={locale}
              onOpen={(e) => setSelectedEvent(e)}
              t={tr}
            />
          </section>
          <section className="content section">
            <div className="section-head">
              <div>
                <h2 className="section-title">{tr("eventsTitle")}</h2>
                <p className="section-subtitle">{tr("eventsSub")}</p>
              </div>
              <button className="link-button" onClick={() => go("events")}>
                {tr("seeAll")} <ChevronRight size={13} />
              </button>
            </div>
            <EventList
              items={nearbyEvents}
              emptyText={eventEmptyText(eventProvinceId, eventsFeedStatus, tr)}
              displayMode={eventsFeedScope}
              locale={locale}
              onOpen={(e) => setSelectedEvent(e)}
              t={tr}
            />
          </section>
          <section className="content section">
            <div className="section-head">
              <div>
                <h2 className="section-title">{tr("mapTitle")}</h2>
                <p className="section-subtitle">{tr("mapSub")}</p>
              </div>
              <button className="link-button" onClick={() => go("map")}>
                {tr("seeAll")} <ChevronRight size={13} />
              </button>
            </div>
            <button
              className="feature-banner"
              style={{ width: "100%", textAlign: "left", cursor: "pointer" }}
              onClick={() => go("map")}
            >
              <span className="tag gold">
                <MapPin size={11} /> OpenStreetMap
              </span>
              <h3>
                {tr("mapTitle1")}
                <br />
                {tr("mapTitle2")}
              </h3>
              <p>{position ? tr("locationFound") : tr("enableLocation")}</p>
            </button>
          </section>
        </>
      );
    if (page === "explore")
      return (
        <>
          <PageHead title={tr("explore")} subtitle={tr("discoverSub")} />
          <div className="content" style={{ paddingTop: 7, paddingBottom: 6 }}>
            <div className="search-bar">
              <Search size={17} />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tr("search")}
              />
            </div>
            <div className="geo-filter-bar">
              <select
                aria-label={tr("regionLabel")}
                value={regionFilter}
                onChange={(e) => {
                  setRegionFilter(e.target.value);
                  setProvinceFilter("all");
                }}
              >
                <option value="Tất cả">{tr("allRegions")}</option>
                {availableRegions.map((reg) => (
                  <option key={reg} value={reg}>
                    {reg}
                  </option>
                ))}
              </select>
              <select
                aria-label={tr("provinceLabel")}
                value={provinceFilter}
                onChange={(e) => setProvinceFilter(e.target.value)}
              >
                <option value="all">{tr("allProvinces")}</option>
                {allUnits
                  .filter(
                    (u) =>
                      regionFilter === "Tất cả" || u.region === regionFilter,
                  )
                  .map((u) => {
                    const legacyHint = u.legacy_names_for_search
                      .filter((n) => n !== u.name)
                      .join(", ");
                    return (
                      <option key={u.id} value={u.id}>
                        {u.name}
                        {legacyHint ? ` (${legacyHint})` : ""}
                      </option>
                    );
                  })}
              </select>
              <button
                type="button"
                className={`filter-chip ${showDirectory ? "active" : ""}`}
                onClick={() => setShowDirectory((v) => !v)}
              >
                <Building2 size={13} /> {tr("provincesDirectory")}
              </button>
            </div>
          </div>
          <div className="filter-row">
            {[
              { id: "Tất cả", label: tr("all") },
              { id: "Di sản", label: categoryName("Di sản", tr) },
              { id: "Thiên nhiên", label: tr("nature") },
              { id: "Văn hóa & Cộng đồng", label: tr("cultureCommunity") },
              { id: "Làng nghề", label: categoryName("Làng nghề", tr) },
              { id: "Ẩm thực", label: categoryName("Ẩm thực", tr) },
            ].map((f) => (
              <button
                key={f.id}
                className={`filter-chip ${exploreFilter === f.id ? "active" : ""}`}
                onClick={() => setExploreFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
          {showDirectory && (
            <section className="content" style={{ paddingTop: 4 }}>
              <div className="province-grid">
                {filteredUnits.map((unit) => {
                  const approvedCount = approvedDestinations.filter(
                    (p) => p.province_id === unit.id,
                  ).length;
                  const active = provinceFilter === unit.id;
                  return (
                    <button
                      type="button"
                      key={unit.id}
                      className={`province-card ${active ? "active" : ""}`}
                      onClick={() => {
                        setProvinceFilter(active ? "all" : unit.id);
                      }}
                    >
                      <div className="province-card-head">
                        <span className="tag">{unit.region}</span>
                        <small>{unit.id}</small>
                      </div>
                      <strong>{unit.name}</strong>
                      <small className="subtle">
                        {tr("legacyNamesLabel")}:{" "}
                        {unit.legacy_names_for_search.join(", ")}
                      </small>
                      <span
                        className={`tag ${approvedCount > 0 ? "green" : "gold"}`}
                        style={{ marginTop: 6 }}
                      >
                        {approvedCount > 0
                          ? `${approvedCount} ${tr("approvedCountSuffix")}`
                          : tr("draftStatusLabel")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
          {visiblePlaces.length ? (
            <div className="list-stack">
              {visiblePlaces.map((p) => (
                <PlaceRow
                  key={p.id}
                  p={p}
                  locale={locale}
                  onOpen={() => setSelected(p)}
                  onFavorite={() => toggleFavorite(p.id)}
                  favorite={favorites.includes(p.id)}
                  distance={distance(p)}
                  t={tr}
                />
              ))}
            </div>
          ) : (
            <Empty
              text={
                provinceFilter !== "all"
                  ? tr("noApprovedInProvince")
                  : tr("emptySearch")
              }
            />
          )}
          <div className="notice">
            {tr("location")} ·{" "}
            {position ? tr("locationFound") : tr("distanceUnavailable")}{" "}
            <button className="link-button" onClick={locate}>
              {tr("enableLocation")}
            </button>
          </div>
        </>
      );
    if (page === "map")
      return (
        <>
          <PageHead title={tr("mapTitle")} subtitle={tr("mapSub")} />
          <div
            className="notice"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <span>
              {position
                ? tr("locationFound")
                : manualProvinceId !== "all"
                  ? `${tr("manualLocationActive")}: ${allUnits.find((u) => u.id === manualProvinceId)?.name ?? ""}`
                  : tr("mapDefaultArea")}
            </span>
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span>{tr("searchRadius")}</span>
              <select
                aria-label={tr("searchRadius")}
                value={radiusKm}
                disabled={!position}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                style={{
                  border: "1px solid #d8bd98",
                  borderRadius: 9,
                  padding: "5px 7px",
                  background: "#fff",
                }}
              >
                {[1, 3, 5, 10, 25, 50].map((radius) => (
                  <option key={radius} value={radius}>
                    {radius} km
                  </option>
                ))}
              </select>
            </label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <button
                className="btn-secondary"
                onClick={locate}
                disabled={locating}
              >
                <LocateFixed size={14} />
                {locating ? "…" : tr("enableLocation")}
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setManualPickerOpen((v) => !v)}
              >
                <Building2 size={14} /> {tr("manualLocationTitle")}
              </button>
            </div>
          </div>
          {(locationDenied || manualPickerOpen) && (
            <div className="profile-panel manual-location-box">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <h3 style={{ margin: 0 }}>{tr("manualLocationTitle")}</h3>
                  <p className="subtle" style={{ margin: "3px 0 0" }}>
                    {tr("manualLocationSub")}
                  </p>
                </div>
                {manualProvinceId !== "all" && (
                  <button
                    type="button"
                    className="link-button"
                    onClick={() => {
                      setManualProvinceId("all");
                      setManualPlaceId("");
                    }}
                  >
                    {tr("clearManualLocation")}
                  </button>
                )}
              </div>
              <div className="geo-filter-bar" style={{ marginTop: 10 }}>
                <select
                  aria-label={`${tr("manualLocationTitle")} - ${tr("provinceLabel")}`}
                  value={manualProvinceId}
                  onChange={(e) => {
                    setManualProvinceId(e.target.value);
                    setManualPlaceId("");
                    if (position) setPosition(null);
                  }}
                >
                  <option value="all">{tr("allProvinces")}</option>
                  {allUnits.map((u) => {
                    const legacyHint = u.legacy_names_for_search
                      .filter((n) => n !== u.name)
                      .join(", ");
                    return (
                      <option key={u.id} value={u.id}>
                        {u.name}
                        {legacyHint ? ` (${legacyHint})` : ""}
                      </option>
                    );
                  })}
                </select>
                {manualProvinceId !== "all" && (
                  <select
                    aria-label={`${tr("manualLocationTitle")} - ${tr("details")}`}
                    value={manualPlaceId}
                    onChange={(e) => setManualPlaceId(e.target.value)}
                  >
                    <option value="">
                      {approvedDestinations.some(
                        (p) => p.province_id === manualProvinceId,
                      )
                        ? tr("all")
                        : tr("noApprovedInProvince")}
                    </option>
                    {approvedDestinations
                      .filter((p) => p.province_id === manualProvinceId)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                  </select>
                )}
              </div>
            </div>
          )}
          <MapPanel
            places={mapPlaces}
            userPosition={position}
            centerOverride={manualCenterOverride}
            onPlace={(id) =>
              setSelected(
                approvedDestinations.find((p) => p.id === id) ?? null,
              )
            }
            label={tr("details")}
            categoryLabel={(type) => categoryName(type, tr)}
          />
          {sortedNearby.length ? (
            <div className="list-stack">
              {sortedNearby.map((p) => (
                <PlaceRow
                  key={p.id}
                  p={p}
                  locale={locale}
                  onOpen={() => setSelected(p)}
                  onFavorite={() => toggleFavorite(p.id)}
                  favorite={favorites.includes(p.id)}
                  distance={distance(p)}
                  t={tr}
                />
              ))}
            </div>
          ) : (
            <Empty
              text={
                manualProvinceId !== "all"
                  ? tr("noApprovedInProvince")
                  : tr("emptySearch")
              }
            />
          )}
        </>
      );
    if (page === "events")
      return (
        <>
          <PageHead title={tr("eventsTitle")} subtitle={tr("eventsSub")} />
          <div className="notice">
            {tr("eventsAllNote")}{" "}
            <a href="https://vietnam.travel/vi/event/" target="_blank" rel="noreferrer">
              {tr("officialCalendar")} <ExternalLink size={12} />
            </a>
          </div>
          <EventList
            items={allCalendarEvents}
            emptyText={
              allCalendarStatus === "loading"
                ? tr("loadingEvents")
                : allCalendarStatus === "unavailable"
                  ? tr("officialEventsUnavailable")
                  : tr("noOfficialEventsNearby")
            }
            displayMode="all"
            locale={locale}
            onOpen={(e) => setSelectedEvent(e)}
            t={tr}
          />
        </>
      );
    if (page === "market")
      return (
        <>
          <PageHead title={tr("marketTitle")} subtitle={tr("marketSub")} />
          <div className="notice">
            {marketConfigured
              ? "Products and prices load from Supabase."
              : "Marketplace requires Supabase; demo products are disabled."}
          </div>
          <div className="filter-row">
            {[
              ["all", "all"],
              ["craft", "craftProducts"],
              ["specialty", "specialties"],
              ["fashion", "fashion"],
            ].map(([id, key]) => (
              <button
                className={`filter-chip ${marketFilter === id ? "active" : ""}`}
                key={id}
                onClick={() => setMarketFilter(id)}
              >
                {tr(key)}
              </button>
            ))}
          </div>
          <div className="product-grid">
            {marketProducts
              .filter(
                (p) =>
                  marketFilter === "all" ||
                  (marketFilter === "craft"
                    ? (p.categorySlug ?? "").includes("craft")
                    : marketFilter === "specialty"
                      ? (p.categorySlug ?? "").includes("goods")
                      : (p.categorySlug ?? "").includes("fashion")),
              )
              .map((p) => (
                <ProductCard
                  key={p.id}
                  p={p}
                  locale={locale}
                  onAdd={() => addToCart(p)}
                  t={tr}
                  enabled={marketConfigured}
                />
              ))}
          </div>
          {marketProducts.length === 0 && (
            <Empty
              text={
                marketConfigured
                  ? "No products are currently available."
                  : "Connect Supabase to enable the marketplace."
              }
            />
          )}
        </>
      );
    if (page === "login")
      return (
        <AuthPage
          busy={authBusy}
          error={authError}
          message={authMessage}
          onSubmit={auth}
          t={tr}
        />
      );
    if (page === "business" || page === "admin") {
      const allowed =
        page === "business" ||
        (page === "admin" &&
          (roles.includes("admin") || roles.includes("editor")));
      if (!authReady) return <div className="empty-state">?</div>;
      if (!session || !allowed)
        return (
          <>
            <PageHead
              title={tr("protectedAccess")}
              subtitle={tr("authRequired")}
            />
            <div className="profile-panel">
              <button
                className="btn-outline"
                onClick={() => go(session ? "account" : "login")}
              >
                {session ? tr("account") : tr("login")}
              </button>
            </div>
          </>
        );
      if (page === "business")
        return (
          <>
            <PageHead
              title="Seller workspace"
              subtitle="Manage your shop, catalog, inventory and fulfillment."
            />
            {sellerBusinesses.length === 0 ? (
              <form
                className="profile-panel"
                onSubmit={submitSeller}
                style={{ display: "grid", gap: 10, marginTop: 16 }}
              >
                <h3>Register a seller business</h3>
                <input
                  required
                  placeholder="Legal business name"
                  value={sellerForm.legalName}
                  onChange={(e) =>
                    setSellerForm((v) => ({ ...v, legalName: e.target.value }))
                  }
                />
                <input
                  required
                  placeholder="Public business name"
                  value={sellerForm.displayName}
                  onChange={(e) =>
                    setSellerForm((v) => ({
                      ...v,
                      displayName: e.target.value,
                    }))
                  }
                />
                <input
                  required
                  placeholder="Store name"
                  value={sellerForm.storeName}
                  onChange={(e) =>
                    setSellerForm((v) => ({ ...v, storeName: e.target.value }))
                  }
                />
                <input
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  placeholder="Unique store URL slug"
                  value={sellerForm.slug}
                  onChange={(e) =>
                    setSellerForm((v) => ({
                      ...v,
                      slug: e.target.value.toLowerCase(),
                    }))
                  }
                />
                <input
                  type="email"
                  placeholder="Contact email"
                  value={sellerForm.contactEmail}
                  onChange={(e) =>
                    setSellerForm((v) => ({
                      ...v,
                      contactEmail: e.target.value,
                    }))
                  }
                />
                <button className="btn-primary">
                  Submit business for verification
                </button>
                <p className="subtle">
                  Businesses and stores are saved in Supabase. Selling starts
                  after review.
                </p>
              </form>
            ) : (
              sellerBusinesses.map((b) => (
                <section
                  className="profile-panel"
                  key={b.id}
                  style={{ marginTop: 14 }}
                >
                  <h3>{b.display_name}</h3>
                  <p className="subtle">
                    Business verification: <b>{b.verification_state}</b>
                  </p>
                  {b.stores.map((store) => (
                    <div key={store.id}>
                      <h4>
                        {store.name} ? {store.status}
                      </h4>
                      {store.status === "draft" && (
                        <button
                          className="btn-outline"
                          onClick={() =>
                            fetch("/api/merchant/stores", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                storeId: store.id,
                                action: "submit",
                              }),
                            })
                              .then(() => fetch("/api/merchant"))
                              .then((r) => r.json())
                              .then((d) =>
                                setSellerBusinesses(d.businesses ?? []),
                              )
                          }
                        >
                          Submit store for review
                        </button>
                      )}
                      <div className="list-stack">
                        {store.products.map((product) => (
                          <div className="cart-row" key={product.id}>
                            <div className="cart-row-info">
                              <b>{product.name}</b>
                              <small>
                                {formatVnd(Number(product.price_vnd))} ? stock{" "}
                                {product.stock_count} ? {product.status}
                              </small>
                            </div>
                            <button
                              className="icon-action"
                              aria-label="Decrease stock"
                              onClick={() =>
                                adjustInventory(
                                  product,
                                  Math.max(0, product.stock_count - 1),
                                )
                              }
                            >
                              ?
                            </button>
                            <button
                              className="icon-action"
                              aria-label="Increase stock"
                              onClick={() =>
                                adjustInventory(
                                  product,
                                  product.stock_count + 1,
                                )
                              }
                            >
                              +
                            </button>
                          </div>
                        ))}
                      </div>
                      <form
                        onSubmit={(e) => submitSellerProduct(e, store.id)}
                        style={{ display: "grid", gap: 8, marginTop: 12 }}
                      >
                        <h4>Add product (review required)</h4>
                        <input
                          required
                          placeholder="Product name"
                          value={sellerProductForm.name}
                          onChange={(e) =>
                            setSellerProductForm((v) => ({
                              ...v,
                              name: e.target.value,
                            }))
                          }
                        />
                        <input
                          required
                          placeholder="Product URL slug"
                          value={sellerProductForm.slug}
                          onChange={(e) =>
                            setSellerProductForm((v) => ({
                              ...v,
                              slug: e.target.value.toLowerCase(),
                            }))
                          }
                        />
                        <input
                          required
                          type="number"
                          min="0"
                          step="1"
                          placeholder="Price (VND)"
                          value={sellerProductForm.priceVnd}
                          onChange={(e) =>
                            setSellerProductForm((v) => ({
                              ...v,
                              priceVnd: e.target.value,
                            }))
                          }
                        />
                        <input
                          required
                          type="number"
                          min="0"
                          step="1"
                          placeholder="Stock quantity"
                          value={sellerProductForm.stockCount}
                          onChange={(e) =>
                            setSellerProductForm((v) => ({
                              ...v,
                              stockCount: e.target.value,
                            }))
                          }
                        />
                        <input
                          placeholder="Origin"
                          value={sellerProductForm.origin}
                          onChange={(e) =>
                            setSellerProductForm((v) => ({
                              ...v,
                              origin: e.target.value,
                            }))
                          }
                        />
                        <textarea
                          placeholder="Product description"
                          value={sellerProductForm.description}
                          onChange={(e) =>
                            setSellerProductForm((v) => ({
                              ...v,
                              description: e.target.value,
                            }))
                          }
                        />
                        <button className="btn-primary">
                          Save product for review
                        </button>
                      </form>
                    </div>
                  ))}
                </section>
              ))
            )}
            <section className="profile-panel" style={{ marginTop: 14 }}>
              <h3>Store orders and fulfillment</h3>
              {sellerOrders.length ? (
                sellerOrders.map((order) => (
                  <div className="cart-row" key={order.id}>
                    <div className="cart-row-info">
                      <b>
                        {order.stores?.name ?? "Store order"} ? {order.state}
                      </b>
                      <small>
                        {formatVnd(Number(order.subtotal_vnd))} ?{" "}
                        {order.orders?.shipping_address?.name} ?{" "}
                        {order.orders?.shipping_address?.phone} ?{" "}
                        {order.orders?.shipping_address?.address}
                      </small>
                    </div>
                    {order.state === "paid" && (
                      <button
                        className="btn-outline"
                        onClick={() => setSellerOrderState(order, "processing")}
                      >
                        Process
                      </button>
                    )}
                    {order.state === "processing" && (
                      <button
                        className="btn-outline"
                        onClick={() => setSellerOrderState(order, "shipped")}
                      >
                        Mark shipped
                      </button>
                    )}
                    {order.state === "shipped" && (
                      <button
                        className="btn-outline"
                        onClick={() => setSellerOrderState(order, "delivered")}
                      >
                        Mark delivered
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="subtle">No seller orders yet.</p>
              )}
            </section>
          </>
        );
      return (
        <>
          <PageHead
            title={tr("adminDestinationsTitle")}
            subtitle={tr("adminDestinationsSub")}
          />
          <AdminDestinationsPanel onToast={tell} />
          {roles.includes("admin") && (
            <>
              <PageHead
                title="Marketplace administration"
                subtitle="Review businesses, stores and products."
              />
              {(["businesses", "stores", "products"] as const).map((kind) => (
                <section
                  className="profile-panel"
                  key={kind}
                  style={{ marginTop: 14 }}
                >
                  <h3>Pending {kind}</h3>
                  {(adminQueue[kind] ?? []).map((item) => (
                    <div className="cart-row" key={item.id}>
                      <div className="cart-row-info">
                        <b>
                          {item.display_name ??
                            item.name ??
                            item.legal_name ??
                            item.id}
                        </b>
                        <small>{item.id}</small>
                      </div>
                      <button
                        className="btn-outline"
                        onClick={() =>
                          reviewListing(
                            (kind === "businesses"
                              ? "business"
                              : kind.slice(0, -1)) as
                              "business" | "store" | "product",
                            item.id,
                            false,
                          )
                        }
                      >
                        Reject
                      </button>
                      <button
                        className="btn-primary"
                        onClick={() =>
                          reviewListing(
                            (kind === "businesses"
                              ? "business"
                              : kind.slice(0, -1)) as
                              "business" | "store" | "product",
                            item.id,
                            true,
                          )
                        }
                      >
                        Approve
                      </button>
                    </div>
                  ))}
                </section>
              ))}
            </>
          )}
        </>
      );
    }
    return (
      <>
        <div className="profile-hero">
          <div className="profile-avatar">
            {session?.email?.[0]?.toUpperCase() ?? "✦"}
          </div>
          <div>
            <h2>{session?.email ?? tr("guest")}</h2>
            <span className="tag gold">
              {session ? tr("supabaseAuth") : tr("guestMode")}
            </span>
          </div>
          <button
            className="icon-button"
            style={{ marginLeft: "auto" }}
            onClick={() => setLangOpen((v) => !v)}
            aria-label={tr("language")}
          >
            <Languages size={17} />
          </button>
        </div>
        {session ? (
          <>
            <div className="profile-panel">
              <h3>{tr("account")}</h3>
              <p className="subtle">{tr("loginText")}</p>
              <div className="stat-grid">
                <div>
                  <strong>{favorites.length}</strong>
                  <span>{tr("favorite")}</span>
                </div>
                <div>
                  <strong>{itinerary.length}</strong>
                  <span>{tr("plan")}</span>
                </div>
                <div>
                  <strong>{cartCount}</strong>
                  <span>{tr("cart")}</span>
                </div>
              </div>
            </div>
            <div className="profile-panel">
              <h3>My orders</h3>
              {customerOrders.length ? (
                customerOrders.map((order) => (
                  <div className="cart-row" key={order.id}>
                    <div className="cart-row-info">
                      <b>
                        {order.id.slice(0, 8)} ? {order.state}
                      </b>
                      <small>
                        {formatVnd(Number(order.total_vnd))} ? payment{" "}
                        {order.payments?.[0]?.status ?? "pending"}
                      </small>
                      {order.order_items?.map((item) => (
                        <small key={item.id}>
                          {item.quantity} ? {item.product_name_snapshot}
                        </small>
                      ))}
                      {order.store_orders?.map((part) => (
                        <small key={part.id}>
                          {part.stores?.name ?? "Store"}: {part.state} ?{" "}
                          {formatVnd(Number(part.subtotal_vnd))}
                        </small>
                      ))}
                    </div>
                    {order.state === "pending_payment" && (
                      <button
                        className="btn-outline"
                        onClick={() => cancelCustomerOrder(order.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p className="subtle">Your Supabase orders appear here.</p>
              )}
            </div>
            <div className="profile-panel" style={{ display: "grid", gap: 9 }}>
              {session && (
                <button className="btn-outline" onClick={() => go("business")}>
                  <Store size={15} />
                  {tr("dashboard")}
                </button>
              )}
              {(roles.includes("admin") || roles.includes("editor")) && (
                <button className="btn-outline" onClick={() => go("admin")}>
                  <LayoutDashboard size={15} />
                  {tr("admin")}
                </button>
              )}
              <button className="btn-outline" onClick={() => setModal("qr")}>
                <QrCode size={15} />
                {tr("qr")}
              </button>
              <button
                className="btn-outline"
                onClick={() => auth("signout")}
                disabled={authBusy}
              >
                <LogOut size={15} />
                {tr("logout")}
              </button>
            </div>
          </>
        ) : (
          <div className="profile-panel">
            <h3>{tr("guest")}</h3>
            <p className="subtle">{tr("guestText")}</p>
            <p className="subtle">{tr("authConfig")}</p>
            <button className="btn-primary" onClick={() => go("login")}>
              <UserRound size={15} />
              {tr("login")}
            </button>
          </div>
        )}
        <div className="profile-panel">
          <h3>
            {tr("favorite")} · {favorites.length}
          </h3>
          {savedPlaces.length ? (
            savedPlaces.map((p) => (
              <PlaceRow
                key={p.id}
                p={p}
                locale={locale}
                onOpen={() => setSelected(p)}
                onFavorite={() => toggleFavorite(p.id)}
                favorite
                distance={distance(p)}
                t={tr}
              />
            ))
          ) : (
            <p className="subtle">{tr("emptySearch")}</p>
          )}
        </div>
        <div className="profile-panel">
          <h3>
            {tr("plan")} · {itineraryPlaces.length}
          </h3>
          {itineraryPlaces.length ? (
            itineraryPlaces.map((p) => (
              <div key={p.id} className="cart-row">
                <button
                  className="link-button"
                  style={{ flex: 1, textAlign: "left" }}
                  onClick={() => setSelected(p)}
                >
                  {p.name}
                </button>
                <button
                  className="icon-action"
                  aria-label={tr("removePlan")}
                  onClick={() => togglePlan(p.id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          ) : (
            <p className="subtle">{tr("emptyPlan")}</p>
          )}
        </div>
      </>
    );
  };
  const titles: Record<Page, string> = {
    home: "home",
    explore: "explore",
    map: "map",
    events: "events",
    market: "market",
    account: "account",
    login: "login",
    business: "business",
    admin: "admin",
  };
  const nav: Page[] = ["home", "explore", "map", "events", "account"];
  const navIndex = nav.indexOf(page);
  return (
    <div className="app-frame" data-ready={authReady ? "true" : "false"}>
      <header className="app-header">
        <button
          className="brand"
          style={{ border: 0, background: "transparent", padding: 0 }}
          onClick={() => go("home")}
          aria-label="Chạm Việt"
        >
          <span className="brand-logo-wrap">
            <Image
              src="/cham_viet_emblem.svg"
              alt="Chạm Việt"
              width={54}
              height={54}
              priority
              className="brand-logo"
            />
          </span>
          <span className="brand-text">
            <span className="brand-name">CHẠM VIỆT</span>
            <span className="brand-tagline">{tr("slogan")}</span>
          </span>
        </button>
        <div className="header-actions">
          <button
            className="language-button"
            onClick={() => setLangOpen((v) => !v)}
            aria-label={tr("language")}
            aria-expanded={langOpen}
          >
            <span className="language-flag">{languageFlags[locale]}</span>
            {locale.toUpperCase()}
          </button>
          <button
            className="icon-button"
            onClick={() => setModal("cart")}
            aria-label={tr("cart")}
          >
            <ShoppingBag size={17} />
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </button>
        </div>
        {langOpen && (
          <div className="language-menu" role="menu">
            <span className="language-menu-title">{tr("language")}</span>
            {(Object.keys(languageNames) as Locale[]).map((l) => (
              <button
                key={l}
                role="menuitem"
                className={`language-option ${locale === l ? "active" : ""}`}
                onClick={() => {
                  setLocale(l);
                  try {
                    localStorage.setItem("cv-locale", l);
                  } catch {}
                  setLangOpen(false);
                }}
              >
                <span className="language-option-flag">{languageFlags[l]}</span>
                <span className="language-option-name">{languageNames[l]}</span>
                {locale === l && <span className="language-check">✓</span>}
              </button>
            ))}
          </div>
        )}
      </header>
      <main className="page-wrap" key={page}>
        {pageContent()}
      </main>
      <nav className="bottom-nav" aria-label={tr("navLabel")}>
        <span
          className="nav-indicator"
          aria-hidden="true"
          style={{
            width: `calc((100% - 20px) / ${nav.length})`,
            transform: `translateX(${Math.max(navIndex, 0) * 100}%)`,
            opacity: navIndex < 0 ? 0 : 1,
          }}
        />
        {nav.map((p, i) => {
          const Icon = [Home, Compass, MapIcon, CalendarDays, UserRound][i];
          return (
            <button
              key={p}
              className={`nav-button ${page === p ? "active" : ""}`}
              onClick={() => go(p)}
            >
              <span className="nav-icon">
                <Icon />
              </span>
              {p === "account" && cartCount > 0 ? (
                <span>
                  {tr(titles[p])} · {cartCount}
                </span>
              ) : (
                <span>{tr(titles[p])}</span>
              )}
            </button>
          );
        })}
      </nav>
      {toastMsg && (
        <div className="toast show" role="status">
          {toastMsg}
        </div>
      )}
      {selected && (
        <PlaceModal
          p={selected}
          locale={locale}
          onClose={() => setSelected(null)}
          onFavorite={() => toggleFavorite(selected.id)}
          favorite={favorites.includes(selected.id)}
          distance={distance(selected)}
          onQr={() => {
            setQrPlace(selected);
            setModal("qr");
          }}
          onPlan={() => togglePlan(selected.id)}
          planned={itinerary.includes(selected.id)}
          t={tr}
        />
      )}
      {selectedEvent && (
        <EventModal
          event={selectedEvent}
          locale={locale}
          onClose={() => setSelectedEvent(null)}
          t={tr}
        />
      )}
      {modal === "cart" && (
        <Modal
          title={tr("cart")}
          closeLabel={tr("close")}
          onClose={() => setModal(null)}
        >
          <div style={{ padding: "0 18px 18px" }}>
            <p className="subtle">
              {marketConfigured
                ? "Prices and stock are checked again when the order is placed."
                : "Supabase is not connected; checkout is unavailable."}
            </p>
            {cartProducts.length ? (
              cartProducts.map(({ product: p, quantity }) => (
                <div key={p.id} className="cart-row">
                  <Image
                    src={p.image || "/marketplace-placeholder.svg"}
                    alt={productText(locale, p.id, "name", p.name)}
                    width={64}
                    height={64}
                    unoptimized
                  />
                  <div className="cart-row-info">
                    <b>{productText(locale, p.id, "name", p.name)}</b>
                    <small>{formatVnd(p.price)}</small>
                  </div>
                  <div className="quantity">
                    <button
                      onClick={() => changeQuantity(p.id, -1)}
                      aria-label={tr("decrease")}
                    >
                      <Minus size={12} />
                    </button>
                    <span>{quantity}</span>
                    <button
                      onClick={() => changeQuantity(p.id, 1)}
                      aria-label={tr("increase")}
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                  <button
                    className="icon-action"
                    onClick={() =>
                      setCart((v) => v.filter((x) => x.id !== p.id))
                    }
                    aria-label={tr("remove")}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            ) : (
              <Empty text={tr("emptyCart")} />
            )}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "15px 0",
                fontWeight: 800,
              }}
            >
              <span>{tr("total")}</span>
              <span>{formatVnd(subtotal)}</span>
            </div>
            <div style={{ display: "grid", gap: 8, margin: "10px 0" }}>
              <input
                aria-label="Recipient name"
                placeholder="Recipient name"
                value={shippingAddress.name}
                onChange={(e) =>
                  setShippingAddress((v) => ({ ...v, name: e.target.value }))
                }
              />
              <input
                aria-label="Phone number"
                placeholder="Phone number"
                inputMode="tel"
                value={shippingAddress.phone}
                onChange={(e) =>
                  setShippingAddress((v) => ({ ...v, phone: e.target.value }))
                }
              />
              <textarea
                aria-label="Delivery address"
                placeholder="Delivery address"
                rows={2}
                value={shippingAddress.address}
                onChange={(e) =>
                  setShippingAddress((v) => ({ ...v, address: e.target.value }))
                }
              />
            </div>
            <p className="subtle">
              Thanh to?n sandbox VNPay; ??n h?ng ch? chuy?n sang ?? thanh to?n
              sau IPN h?p l?.
            </p>
            <button
              className="btn-primary"
              style={{ width: "100%" }}
              onClick={checkout}
              disabled={!cartProducts.length || !marketConfigured}
            >
              {tr("checkout")}
            </button>
          </div>
        </Modal>
      )}
      {modal === "qr" && (
        <Modal
          title={tr("qr")}
          closeLabel={tr("close")}
          onClose={() => setModal(null)}
        >
          <div className="qr-panel">
            <QRCodeSVG
              value={
                typeof window !== "undefined"
                  ? `${window.location.origin}/?place=${qrPlace?.id ?? approvedDestinations[0]?.id ?? "imperial-city"}`
                  : "/"
              }
              size={190}
              level="H"
            />
            <b>{qrPlace?.name ?? approvedDestinations[0]?.name ?? "Chạm Việt"}</b>
            <span className="subtle">{tr("qrText")}</span>
            <button
              className="btn-outline"
              onClick={() =>
                share(
                  `${window.location.origin}/?place=${qrPlace?.id ?? approvedDestinations[0]?.id ?? "imperial-city"}`,
                )
              }
            >
              <Share2 size={14} />
              {tr("copy")}
            </button>
          </div>
        </Modal>
      )}
      {installPrompt && (
        <button
          className="install-fab"
          onClick={() => {
            void installPrompt.prompt();
            setInstallPrompt(null);
          }}
        >
          <Download size={15} /> {tr("installApp")}
        </button>
      )}
    </div>
  );
}

function PageHead({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>
  );
}
function categoryName(value: string, t: (s: string) => string) {
  const keys: Record<string, string> = {
    "Di sản": "heritage",
    "Ẩm thực": "food",
    "Làng nghề": "craft",
    "Cửa hàng": "shop",
    "Lễ hội": "festival",
    "Triển lãm": "exhibition",
    "Thiên nhiên": "nature",
    "Văn hóa & Cộng đồng": "cultureCommunity",
  };
  return t(keys[value] ?? value);
}
function categoryNote(value: string, locale: Locale) {
  const map: Record<string, Record<Locale, string>> = {
    "Di sản": {
      vi: "Lịch sử & kiến trúc",
      en: "History & architecture",
      ko: "역사와 건축",
      ja: "歴史と建築",
      zh: "历史与建筑",
    },
    "Ẩm thực": {
      vi: "Hương vị địa phương",
      en: "Local flavors",
      ko: "지역의 맛",
      ja: "地元の味",
      zh: "地方风味",
    },
    "Làng nghề": {
      vi: "Gặp gỡ nghệ nhân",
      en: "Meet local artisans",
      ko: "현지 장인 만나기",
      ja: "職人に出会う",
      zh: "拜访当地手艺人",
    },
    "Lễ hội": {
      vi: "Văn hóa truyền thống",
      en: "Living traditions",
      ko: "전통문화",
      ja: "伝統文化",
      zh: "传统文化",
    },
    "Cửa hàng": {
      vi: "Đặc sản & thủ công",
      en: "Local goods & crafts",
      ko: "특산품과 공예",
      ja: "特産品と工芸",
      zh: "特产与手工艺",
    },
    "Triển lãm": {
      vi: "Sự kiện quanh bạn",
      en: "Events near you",
      ko: "주변 행사",
      ja: "近くのイベント",
      zh: "附近活动",
    },
  };
  return map[value]?.[locale] ?? value;
}
function Empty({ text }: { text: string }) {
  return <div className="empty-state">{text}</div>;
}
function PlaceCard({
  p,
  locale,
  onOpen,
  onFavorite,
  favorite,
  distance,
  t,
}: {
  p: DestinationProfile;
  locale: Locale;
  onOpen: () => void;
  onFavorite: () => void;
  favorite: boolean;
  distance: string;
  t: (s: string) => string;
}) {
  const resolvedName = resolveDestinationField(locale, p, "name");
  const resolvedDesc = resolveDestinationField(locale, p, "description");
  const coverUrl = p.image_urls[0] ?? null;
  return (
    <article className="place-card">
      <button className="card-media" onClick={onOpen}>
        {coverUrl ? (
          <Image
            className="place-image"
            src={coverUrl}
            alt={resolvedName.text ?? p.name}
            width={380}
            height={246}
            unoptimized
          />
        ) : (
          <div className="place-image place-no-image">
            <span>{p.province_name}</span>
          </div>
        )}
      </button>
      <div className="place-info">
        <span className="tag">{categoryName(p.type, t)}</span>
        <h3>{resolvedName.text ?? p.name}</h3>
        <small className="subtle" style={{ display: "block", marginBottom: 4 }}>
          {p.province_name} · {p.region}
        </small>
        <p>{resolvedDesc.text ?? p.short_description}</p>
        <div className="card-foot">
          <span>{distance}</span>
          <button
            className="icon-action"
            onClick={onFavorite}
            aria-label={t(favorite ? "remove" : "favorite")}
          >
            <Heart size={15} fill={favorite ? "#85131a" : "none"} />
          </button>
        </div>
      </div>
    </article>
  );
}
function PlaceRow({
  p,
  locale,
  onOpen,
  onFavorite,
  favorite,
  distance,
  t,
}: {
  p: DestinationProfile;
  locale: Locale;
  onOpen: () => void;
  onFavorite: () => void;
  favorite: boolean;
  distance: string;
  t: (s: string) => string;
}) {
  const resolvedName = resolveDestinationField(locale, p, "name");
  const resolvedDesc = resolveDestinationField(locale, p, "description");
  const coverUrl = p.image_urls[0] ?? null;
  return (
    <article className="list-card">
      <button className="card-media" onClick={onOpen}>
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={resolvedName.text ?? p.name}
            width={228}
            height={244}
            unoptimized
          />
        ) : (
          <div className="list-card-no-image">
            <span>{p.province_name}</span>
          </div>
        )}
      </button>
      <div className="list-card-content">
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <span className="tag">{categoryName(p.type, t)}</span>
          <span className="tag gold">{p.province_name}</span>
        </div>
        <h3>{resolvedName.text ?? p.name}</h3>
        <p>{resolvedDesc.text ?? p.short_description}</p>
        <div className="card-foot">
          <span>
            <MapPin size={11} /> {distance}
          </span>
          <button
            className="icon-action"
            onClick={onFavorite}
            aria-label={t(favorite ? "remove" : "favorite")}
          >
            <Heart size={14} fill={favorite ? "#85131a" : "none"} />
          </button>
        </div>
      </div>
    </article>
  );
}
function ProductCard({
  p,
  locale,
  onAdd,
  t,
  enabled,
}: {
  p: Product;
  locale: Locale;
  onAdd: () => void;
  t: (s: string) => string;
  enabled: boolean;
}) {
  return (
    <article className="product-card">
      <Image
        className="product-image"
        src={p.image || "/marketplace-placeholder.svg"}
        alt={productText(locale, p.id, "name", p.name)}
        width={380}
        height={280}
        unoptimized
      />
      <div className="product-info">
        <span className="tag green">
          {productText(locale, p.id, "category", p.category)}
        </span>
        <h3>{productText(locale, p.id, "name", p.name)}</h3>
        <p>
          {t("origin")}: {productText(locale, p.id, "origin", p.origin)}
        </p>
        <p className="subtle">
          {productText(locale, p.id, "description", p.description)}
        </p>
        <div className="card-foot">
          <span className="product-price">
            {formatVnd(p.price)}{" "}
            <small className="subtle">· {t("samplePrice")}</small>
          </span>
          <button
            className="icon-action"
            onClick={onAdd}
            aria-label={t("addCart")}
            disabled={!enabled || p.stock === null || p.stock === 0}
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
function eventEmptyText(
  provinceId: string | null,
  status: "idle" | "loading" | "ready" | "unavailable",
  t: (key: string) => string,
): string {
  if (!provinceId) return t("eventsLocationPrompt");
  if (status === "loading") return t("loadingEvents");
  if (status === "unavailable") return t("officialEventsUnavailable");
  return t("noOfficialEventsNearby");
}
function officialEventDate(event: EventItem): string {
  const start = new Date(event.start);
  const end = new Date(event.end);
  const format = (date: Date) =>
    `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`;
  return start.getFullYear() === end.getFullYear()
    ? `${format(start)}–${format(end)} · ${end.getFullYear()}`
    : `${format(start)}/${start.getFullYear()}–${format(end)}/${end.getFullYear()}`;
}
function EventList({
  items,
  emptyText,
  displayMode,
  locale,
  onOpen,
  t,
}: {
  items: typeof events;
  emptyText: string;
  displayMode: "local" | "year" | "all";
  locale: Locale;
  onOpen: (e: (typeof events)[number]) => void;
  t: (s: string) => string;
}) {
  if (items.length === 0)
    return (
      <div className="empty-state">
        <p>{emptyText}</p>
        <a href="https://vietnam.travel/vi/event/" target="_blank" rel="noreferrer">
          {t("officialCalendar")} <ExternalLink size={13} />
        </a>
      </div>
    );
  return (
    <div className={displayMode !== "local" ? "event-list event-list--official" : "event-list"}>
      {items.map((e) => {
        const status = eventStatus(e);
        const badgeClass =
          status === "ongoing" ? "green" : status === "upcoming" ? "gold" : "";
        if (displayMode !== "local")
          return (
            <article key={e.id} className="official-event-card">
              <a className="official-event-card__image" href={e.source_url} target="_blank" rel="noreferrer">
                {e.image ? (
                  <Image src={e.image} alt="" width={480} height={270} unoptimized />
                ) : (
                  <span className="event-image-placeholder"><CalendarDays size={28} /></span>
                )}
              </a>
              <div className="official-event-card__body">
                <span className={`tag ${badgeClass}`}>{status === "ongoing" && <span className="live-dot" />}{t(status)}</span>
                <span className="official-event-card__date">{officialEventDate(e)}</span>
                <h3>{eventText(locale, e.id, "name", e.name)}</h3>
                <p><MapPin size={12} /> {eventText(locale, e.id, "venue", e.venue)}</p>
                <p>{eventText(locale, e.id, "description", e.description)}</p>
                <a className="link-button" href={e.source_url} target="_blank" rel="noreferrer">
                  {t("officialSource")} <ExternalLink size={12} />
                </a>
              </div>
            </article>
          );
        return (
          <article key={e.id} className="event-card">
            {e.image ? (
              <Image
                src={e.image}
                alt={eventText(locale, e.id, "name", e.name)}
                width={230}
                height={278}
                unoptimized
              />
            ) : (
              <div className="event-image-placeholder" aria-hidden="true">
                <CalendarDays size={28} />
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <span className={`tag ${badgeClass}`}>
                {status === "ongoing" && <span className="live-dot" />}
                {t(status)}
              </span>
              <span className={`tag ${e.schedule_status === "planned" ? "gold" : "green"}`}>
                {t(e.schedule_status === "planned" ? "eventPlanned" : "eventOfficial")}
              </span>
              <h3>{eventText(locale, e.id, "name", e.name)}</h3>
              <p>
                <CalendarDays size={11} /> {eventWhen(e)}
              </p>
              <p>
                <MapPin size={11} /> {eventText(locale, e.id, "venue", e.venue)}
              </p>
              <p>{eventText(locale, e.id, "description", e.description)}</p>
              <button className="link-button" onClick={() => onOpen(e)}>
                {t("details")} <ChevronRight size={13} />
              </button>
              <a className="link-button" href={e.source_url} target="_blank" rel="noreferrer">
                {t("officialSource")} <ExternalLink size={12} />
              </a>
            </div>
          </article>
        );
      })}
    </div>
  );
}
function EventModal({
  event,
  locale,
  onClose,
  t,
}: {
  event: (typeof events)[number];
  locale: Locale;
  onClose: () => void;
  t: (s: string) => string;
}) {
  return (
    <Modal
      title={eventText(locale, event.id, "name", event.name)}
      closeLabel={t("close")}
      onClose={onClose}
    >
      {event.image ? (
        <Image
          src={event.image}
          alt={eventText(locale, event.id, "name", event.name)}
          width={900}
          height={500}
          unoptimized
          style={{ width: "100%", height: 210, objectFit: "cover" }}
        />
      ) : (
        <div className="event-modal-image-placeholder" aria-hidden="true">
          <CalendarDays size={42} />
        </div>
      )}
      <div style={{ padding: "16px 18px 20px" }}>
        <span
          className={`tag ${
            eventStatus(event) === "ongoing"
              ? "green"
              : eventStatus(event) === "upcoming"
                ? "gold"
                : ""
          }`}
        >
          {eventStatus(event) === "ongoing" && <span className="live-dot" />}
          {t(eventStatus(event))}
        </span>
        <p className="subtle">
          <CalendarDays size={13} /> {eventWhen(event)}
        </p>
        <p className="subtle">
          <MapPin size={13} />{" "}
          {eventText(locale, event.id, "venue", event.venue)}
        </p>
        <p className="subtle">
          <Navigation size={13} /> {event.address}
        </p>
        <p style={{ fontSize: 14, lineHeight: 1.7 }}>
          {eventText(locale, event.id, "description", event.description)}
        </p>
        <p className="subtle">{t(event.schedule_status === "planned" ? "eventPlanned" : "eventOfficial")}</p>
        <p><a href={event.source_url} target="_blank" rel="noreferrer"><ExternalLink size={13} /> {t("officialSource")}: {event.source_name}</a></p>
        {!event.verified && <div className="notice">{t("verified")}</div>}
        <div className="notice">{t("eventNotBookable")}</div>
      </div>
    </Modal>
  );
}
function Modal({
  title,
  closeLabel,
  onClose,
  children,
}: {
  title: string;
  closeLabel: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section className="modal" role="dialog" aria-modal="true">
        <div className="modal-head">
          <h2>{title}</h2>
          <button
            className="modal-close"
            onClick={onClose}
            aria-label={closeLabel}
          >
            <X size={17} />
          </button>
        </div>
        {children}
      </section>
    </div>
  );
}
function PlaceModal({
  p,
  locale,
  onClose,
  onFavorite,
  favorite,
  distance,
  onQr,
  onPlan,
  planned,
  t,
}: {
  p: DestinationProfile;
  locale: Locale;
  onClose: () => void;
  onFavorite: () => void;
  favorite: boolean;
  distance: string;
  onQr: () => void;
  onPlan: () => void;
  planned: boolean;
  t: (s: string) => string;
}) {
  const resolvedName = resolveDestinationField(locale, p, "name");
  const resolvedDesc = resolveDestinationField(locale, p, "description");
  const resolvedStory = resolveDestinationField(locale, p, "story");
  const resolvedAddress = resolveDestinationField(locale, p, "address");
  const hasVerifiedCoords =
    p.coordinates_status === "verified" &&
    p.latitude !== null &&
    p.longitude !== null;
  const coverUrl = p.image_urls[0] ?? null;
  const legacyHint = p.legacy_names_for_search
    .filter((n) => n !== p.province_name)
    .join(", ");

  return (
    <Modal
      title={resolvedName.text ?? p.name}
      closeLabel={t("close")}
      onClose={onClose}
    >
      {coverUrl ? (
        <DestinationProfileGallery images={p.image_urls} alt={resolvedName.text ?? p.name} />
      ) : (
        <div className="modal-no-image">
          <span>{p.province_name} · {p.region}</span>
          <small>{t("notUpdated")}</small>
        </div>
      )}
      {p.image_attributions?.[0]?.copyright && <p className="subtle" style={{ padding: "0 14px", margin: "6px 0" }}>Image credit: {p.image_attributions[0].copyright}{p.image_attributions[0].source ? <> · <a href={p.image_attributions[0].source} target="_blank" rel="noreferrer">Source</a></> : null}</p>}
      <div style={{ padding: "15px 18px 19px" }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>
          <span className="tag">{p.category || categoryName(p.type, t)}</span>
          <span className="tag gold">{p.province_name}</span>
          <span className="tag">{p.region}</span>
        </div>
        {legacyHint && (
          <p className="subtle" style={{ marginTop: 0 }}>
            <Building2 size={12} /> {t("legacyNamesLabel")}: {legacyHint}
          </p>
        )}
        {(resolvedName.pending || resolvedDesc.pending) && (
          <div className="notice" style={{ margin: "8px 0" }}>
            <Globe size={12} /> {t("translationPendingNotice")}
          </div>
        )}
        <p style={{ fontSize: 14, lineHeight: 1.7 }}>
          {resolvedDesc.text ?? p.short_description}
        </p>
        {resolvedStory.text && (
          <>
            <h3 style={{ fontSize: 15 }}>{t("story")}</h3>
            <p className="subtle">{resolvedStory.text}</p>
          </>
        )}
        {p.experiences.length > 0 && (
          <>
            <h3 style={{ fontSize: 15 }}>{t("experiencesLabel")}</h3>
            <p className="subtle">{p.experiences.join(" · ")}</p>
          </>
        )}
        {p.nearby_shops.length > 0 && (
          <p className="subtle">
            <Store size={12} /> {t("nearbyShopsLabel")}:{" "}
            {p.nearby_shops.join(", ")}
          </p>
        )}
        {p.nearby_events.length > 0 && (
          <p className="subtle">
            <CalendarDays size={12} /> {t("nearbyEventsLabel")}:{" "}
            {p.nearby_events.join(", ")}
          </p>
        )}
        <p className="subtle">
          <MapPin size={12} /> {t("address")}:{" "}
          {resolvedAddress.text ?? t("notUpdated")}
        </p>
        <p className="subtle">
          <Clock3 size={12} /> {t("hours")}:{" "}
          {p.opening_hours ?? t("notUpdated")}
        </p>
        <p className="subtle">
          <Ticket size={12} /> {t("price")}:{" "}
          {p.ticket_price ?? t("notUpdated")}
        </p>
        {p.official_website && (
          <p className="subtle">
            <Globe size={12} /> {t("websiteLabel")}:{" "}
            <a href={p.official_website} target="_blank" rel="noreferrer">
              {p.official_website}
            </a>
          </p>
        )}
        {p.phone && (
          <p className="subtle">
            <Phone size={12} /> {t("phoneLabel")}: {p.phone}
          </p>
        )}
        <p className="subtle">
          <Navigation size={12} /> {distance} ·{" "}
          {hasVerifiedCoords
            ? t("coordsVerifiedBadge")
            : t("coordsPendingBadge")}
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2,1fr)",
            gap: 8,
            marginTop: 14,
          }}
        >
          {hasVerifiedCoords ? (
            <a
              className="btn-primary"
              href={`https://www.openstreetmap.org/directions?from=&to=${p.latitude}%2C${p.longitude}`}
              target="_blank"
              rel="noreferrer"
            >
              {t("route")} <ExternalLink size={13} />
            </a>
          ) : (
            <button className="btn-outline" disabled>
              {t("locationUnverified")}
            </button>
          )}
          <button
            className="btn-outline"
            onClick={onFavorite}
            aria-label={t(favorite ? "remove" : "favorite")}
          >
            <Heart size={13} fill={favorite ? "#85131a" : "none"} />
            {t(favorite ? "remove" : "favorite")}
          </button>
          <button className="btn-outline" onClick={onQr}>
            <QrCode size={13} />
            {t("qr")}
          </button>
          <button className="btn-outline" onClick={onPlan}>
            <ClipboardList size={13} />
            {t(planned ? "removePlan" : "addPlan")}
          </button>
        </div>
      </div>
    </Modal>
  );
}

function DestinationProfileGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const touchStart = useState<{ x: number; y: number } | null>(null);
  const move = (direction: number) => setActive((index) => (index + direction + images.length) % images.length);
  return <div>
    <button type="button" onClick={() => setFullscreen(true)} aria-label="Open image fullscreen" style={{ border: 0, padding: 0, width: "100%", background: "transparent" }}>
      <Image src={images[active]} alt={alt} width={1200} height={675} unoptimized priority={active === 0} style={{ width: "100%", height: 230, objectFit: "cover" }} onTouchStart={(e) => { touchStart[1]({ x: e.touches[0].clientX, y: e.touches[0].clientY }); }} onTouchEnd={(e) => { const start = touchStart[0]; if (!start) return; const dx = e.changedTouches[0].clientX - start.x; const dy = e.changedTouches[0].clientY - start.y; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1); }} />
    </button>
    {images.length > 1 && <div style={{ display: "flex", gap: 6, overflowX: "auto", padding: "8px 12px" }}>{images.map((src, index) => <button key={`${src}-${index}`} type="button" onClick={() => setActive(index)} aria-label={`Show image ${index + 1}`} style={{ border: index === active ? "2px solid #85131a" : "1px solid #ddd", padding: 0, borderRadius: 6, flex: "0 0 78px", overflow: "hidden" }}><Image src={src} alt={`${alt} ${index + 1}`} width={96} height={64} unoptimized loading="lazy" style={{ display: "block", width: 78, height: 52, objectFit: "cover" }} /></button>)}</div>}
    {fullscreen && <div role="dialog" aria-modal="true" aria-label={`${alt} image gallery`} onClick={() => setFullscreen(false)} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,.94)", display: "grid", placeItems: "center", padding: 16 }}><button type="button" aria-label="Close fullscreen gallery" onClick={() => setFullscreen(false)} style={{ position: "absolute", top: 16, right: 16, color: "white", background: "transparent", border: 0, fontSize: 30 }}>×</button><button type="button" onClick={(e) => { e.stopPropagation(); move(-1); }} style={{ position: "absolute", left: 10, color: "white", background: "transparent", border: 0, fontSize: 34 }}>‹</button><Image src={images[active]} alt={alt} width={1600} height={1000} unoptimized style={{ maxWidth: "100%", maxHeight: "86vh", width: "auto", height: "auto", objectFit: "contain" }} /><button type="button" onClick={(e) => { e.stopPropagation(); move(1); }} style={{ position: "absolute", right: 10, color: "white", background: "transparent", border: 0, fontSize: 34 }}>›</button></div>}
  </div>;
}
function AuthPage({
  busy,
  error,
  message,
  onSubmit,
  t,
}: {
  busy: boolean;
  error: string;
  message: string;
  onSubmit: (
    action: "signin" | "signup" | "reset",
    email?: string,
    password?: string,
  ) => Promise<void>;
  t: (s: string) => string;
}) {
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  return (
    <div className="auth-wrap">
      <div className="auth-mark">
        <Image
          src="/cham_viet_emblem.svg"
          alt="Chạm Việt"
          width={76}
          height={76}
          priority
        />
      </div>
      <h1>
        {mode === "signin"
          ? t("signIn")
          : mode === "signup"
            ? t("signUp")
            : t("resetPassword")}
      </h1>
      <p className="subtle">
        {mode === "reset" ? t("resetHelp") : t("loginText")}
      </p>
      <div className="oauth-stack">
        <a className="btn-oauth" href="/api/auth/oauth?provider=google">
          <svg
            className="oauth-logo"
            width="18"
            height="18"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              fill="#EA4335"
              d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
              fill="#4285F4"
              d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.17 7.09-10.32 7.09-17.65z"
            />
            <path
              fill="#FBBC05"
              d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
              fill="#34A853"
              d="M24 48c6.48 0 11.93-2.13 15.89-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
          </svg>{" "}
          {t("continueWithGoogle")}
        </a>
        <a className="btn-oauth" href="/api/auth/oauth?provider=facebook">
          <svg
            className="oauth-logo"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              fill="#1877F2"
              d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.887v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"
            />
          </svg>{" "}
          {t("continueWithFacebook")}
        </a>
        <div className="oauth-divider">
          <span>{t("orDivider")}</span>
        </div>
      </div>
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          void onSubmit(
            mode,
            String(d.get("email")),
            mode === "reset" ? undefined : String(d.get("password")),
          );
        }}
      >
        <label className="field">
          <span>{t("email")}</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        {mode !== "reset" && (
          <label className="field">
            <span>{t("password")}</span>
            <input
              name="password"
              type="password"
              autoComplete={
                mode === "signin" ? "current-password" : "new-password"
              }
              minLength={8}
              required
            />
          </label>
        )}
        <button className="btn-primary" disabled={busy}>
          {busy
            ? "…"
            : mode === "signin"
              ? t("signIn")
              : mode === "signup"
                ? t("signUp")
                : t("sendReset")}
        </button>
      </form>
      {error && (
        <div className="notice" role="alert">
          {error}
        </div>
      )}
      {message && <div className="notice">{message}</div>}
      {mode === "signin" && (
        <button className="link-button" onClick={() => setMode("reset")}>
          {t("forgotPassword")}
        </button>
      )}
      <p className="subtle" style={{ marginTop: 17 }}>
        {t("authConfig")}
      </p>
      <button
        className="link-button"
        onClick={() => setMode((v) => (v === "signin" ? "signup" : "signin"))}
      >
        {mode === "signup" ? t("signIn") : t("signUp")}
      </button>
    </div>
  );
}
