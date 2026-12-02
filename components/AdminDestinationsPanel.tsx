"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Globe,
  ImagePlus,
  MapPin,
  Plus,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import {
  approvedLanguageCount,
  DESTINATION_DATA_STATUS_LABELS,
  filterDestinations,
  getRegionsFromUnits,
  type AdministrativeUnit,
  type DestinationDataStatus,
  type DestinationProfile,
  type TranslationEntryStatus,
  type TranslationTargetKey,
} from "@/lib/data";

type AdminDestinationRow = DestinationProfile;

const TRANSLATION_TARGETS: { key: TranslationTargetKey; label: string }[] = [
  { key: "en", label: "English (EN)" },
  { key: "ko", label: "한국어 (KO)" },
  { key: "ja", label: "日本語 (JA)" },
  { key: "zh-CN", label: "简体中文 (ZH-CN)" },
];

export default function AdminDestinationsPanel({
  onToast,
}: {
  onToast: (msg: string) => void;
}) {
  const [units, setUnits] = useState<AdministrativeUnit[]>([]);
  const [profiles, setProfiles] = useState<AdminDestinationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [regionFilter, setRegionFilter] = useState<string>("Tất cả");
  const [provinceFilter, setProvinceFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  const [createForm, setCreateForm] = useState({
    name: "",
    province_id: "vn-03",
    category: "Di sản – kiến trúc",
    short_description: "",
    story: "",
    address_text: "",
    opening_hours: "",
    ticket_price: "",
    official_website: "",
    phone: "",
    latitude: "",
    longitude: "",
    coordinate_source: "",
    source_note: "",
  });

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    category: "",
    short_description: "",
    story: "",
    address_text: "",
    opening_hours: "",
    ticket_price: "",
    official_website: "",
    phone: "",
    source_note: "",
  });

  const [coordTargetId, setCoordTargetId] = useState<string | null>(null);
  const [coordForm, setCoordForm] = useState({
    latitude: "",
    longitude: "",
    coordinate_source: "",
  });

  const [uploadTargetId, setUploadTargetId] = useState<string | null>(null);
  const [uploadForm, setUploadForm] = useState<{
    file: File | null;
    copyright: string;
    source: string;
  }>({ file: null, copyright: "", source: "" });

  const [transTargetId, setTransTargetId] = useState<string | null>(null);
  const [transLocale, setTransLocale] = useState<TranslationTargetKey>("en");
  const [transForm, setTransForm] = useState({
    name: "",
    short_description: "",
    story: "",
    address_text: "",
  });

  const loadAdminDestinations = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/destinations");
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Không tải được danh sách hồ sơ điểm đến.");
      }
      setUnits(data.administrativeUnits ?? []);
      setProfiles(data.profiles ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Không tải được dữ liệu quản trị điểm đến.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAdminDestinations();
  }, [loadAdminDestinations]);

  const regions = useMemo(() => getRegionsFromUnits(units), [units]);

  const filteredProfiles = useMemo(() => {
    const base = filterDestinations(profiles, units, {
      region: regionFilter,
      provinceId: provinceFilter,
      query: search,
      includeDrafts: true,
    });
    if (statusFilter === "all") return base;
    return base.filter((p) => p.data_status === statusFilter);
  }, [profiles, units, regionFilter, provinceFilter, search, statusFilter]);

  const kpis = useMemo(() => {
    const total = profiles.length;
    const approved = profiles.filter((p) => p.data_status === "approved").length;
    const drafts = profiles.filter(
      (p) => p.data_status === "draft_needs_local_verification",
    ).length;
    const verifiedCoords = profiles.filter(
      (p) => p.coordinates_status === "verified",
    ).length;
    const pendingTrans = profiles.filter(
      (p) => p.translation_status !== "all_target_translations_approved",
    ).length;
    return { total, approved, drafts, verifiedCoords, pendingTrans };
  }, [profiles]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const lat = createForm.latitude.trim()
      ? Number(createForm.latitude)
      : undefined;
    const lng = createForm.longitude.trim()
      ? Number(createForm.longitude)
      : undefined;

    const res = await fetch("/api/admin/destinations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: createForm.name,
        province_id: createForm.province_id,
        category: createForm.category,
        short_description: createForm.short_description,
        story: createForm.story || null,
        address_text: createForm.address_text || null,
        opening_hours: createForm.opening_hours || null,
        ticket_price: createForm.ticket_price || null,
        official_website: createForm.official_website || null,
        phone: createForm.phone || null,
        latitude: lat,
        longitude: lng,
        coordinate_source: createForm.coordinate_source || null,
        source_note: createForm.source_note || null,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onToast(data.error ?? "Không tạo được hồ sơ điểm đến.");
      return;
    }
    onToast("Đã tạo hồ sơ mới ở trạng thái Đang cập nhật/Chờ xác minh.");
    setShowCreate(false);
    setCreateForm({
      name: "",
      province_id: "vn-03",
      category: "Di sản – kiến trúc",
      short_description: "",
      story: "",
      address_text: "",
      opening_hours: "",
      ticket_price: "",
      official_website: "",
      phone: "",
      latitude: "",
      longitude: "",
      coordinate_source: "",
      source_note: "",
    });
    await loadAdminDestinations();
  }

  async function handleReview(id: string, data_status: DestinationDataStatus) {
    const res = await fetch("/api/admin/destinations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "review", id, data_status }),
    });
    const data = await res.json();
    if (!res.ok) {
      onToast(data.error ?? "Cập nhật trạng thái duyệt thất bại.");
      return;
    }
    onToast(
      `Đã cập nhật trạng thái: ${DESTINATION_DATA_STATUS_LABELS[data_status].vi}`,
    );
    await loadAdminDestinations();
  }

  function startEdit(p: AdminDestinationRow) {
    setEditingId(p.id);
    setEditForm({
      name: p.name,
      category: p.category,
      short_description: p.short_description,
      story: p.story ?? "",
      address_text: p.address_text ?? "",
      opening_hours: p.opening_hours ?? "",
      ticket_price: p.ticket_price ?? "",
      official_website: p.official_website ?? "",
      phone: p.phone ?? "",
      source_note: p.source_note ?? "",
    });
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingId) return;
    const res = await fetch("/api/admin/destinations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_profile",
        id: editingId,
        ...editForm,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onToast(data.error ?? "Lưu hồ sơ thất bại.");
      return;
    }
    onToast("Đã cập nhật thông tin hồ sơ.");
    setEditingId(null);
    await loadAdminDestinations();
  }

  async function saveCoords(e: React.FormEvent) {
    e.preventDefault();
    if (!coordTargetId) return;
    const res = await fetch("/api/admin/destinations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "verify_coordinates",
        id: coordTargetId,
        latitude: Number(coordForm.latitude),
        longitude: Number(coordForm.longitude),
        coordinate_source: coordForm.coordinate_source,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onToast(data.error ?? "Xác minh tọa độ thất bại.");
      return;
    }
    onToast("Đã lưu tọa độ từ nguồn được xác minh.");
    setCoordTargetId(null);
    await loadAdminDestinations();
  }

  async function handleUploadImage(e: React.FormEvent) {
    e.preventDefault();
    if (!uploadTargetId || !uploadForm.file) {
      onToast("Vui lòng chọn tệp ảnh.");
      return;
    }
    const fd = new FormData();
    fd.set("destinationId", uploadTargetId);
    fd.set("file", uploadForm.file);
    fd.set("copyright", uploadForm.copyright);
    fd.set("source", uploadForm.source);
    const res = await fetch("/api/admin/destinations/upload", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    if (!res.ok) {
      onToast(data.error ?? "Tải ảnh thất bại.");
      return;
    }
    onToast("Đã tải lên ảnh kèm thông tin bản quyền.");
    setUploadTargetId(null);
    setUploadForm({ file: null, copyright: "", source: "" });
    await loadAdminDestinations();
  }

  function openTranslations(
    p: AdminDestinationRow,
    loc: TranslationTargetKey = "en",
  ) {
    setTransTargetId(p.id);
    setTransLocale(loc);
    const entry = p.translations?.[loc];
    setTransForm({
      name: entry?.name ?? "",
      short_description: entry?.short_description ?? "",
      story: entry?.story ?? "",
      address_text: entry?.address_text ?? "",
    });
  }

  async function saveTranslation(status: TranslationEntryStatus) {
    if (!transTargetId) return;
    const res = await fetch("/api/admin/destinations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_translation",
        id: transTargetId,
        locale: transLocale,
        status,
        ...transForm,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onToast(data.error ?? "Lưu bản dịch thất bại.");
      return;
    }
    onToast(
      status === "approved"
        ? `Đã duyệt bản dịch ${transLocale.toUpperCase()}.`
        : `Đã lưu bản nháp dịch ${transLocale.toUpperCase()}.`,
    );
    await loadAdminDestinations();
  }

  return (
    <section className="profile-panel" style={{ marginTop: 16 }}>
      <div className="section-head" style={{ marginBottom: 10 }}>
        <div>
          <h3 style={{ margin: 0 }}>
            Quản lý hồ sơ điểm đến ({kpis.total} hồ sơ · {units.length} đơn vị)
          </h3>
          <p className="subtle" style={{ marginTop: 4 }}>
            Hồ sơ <b>draft_needs_local_verification</b> được gắn nhãn{" "}
            <span className="tag gold">Đang cập nhật/Chờ xác minh</span> và
            không hiển thị công khai cho người dùng.
          </p>
        </div>
        <button
          className="btn-primary"
          type="button"
          onClick={() => setShowCreate((v) => !v)}
        >
          <Plus size={14} /> Thêm hồ sơ
        </button>
      </div>

      <div className="dashboard-kpis" style={{ padding: 0, marginBottom: 14 }}>
        <div className="kpi">
          <small>Đã duyệt công khai</small>
          <strong>{kpis.approved}</strong>
        </div>
        <div className="kpi">
          <small>Đang cập nhật/Chờ xác minh</small>
          <strong>{kpis.drafts}</strong>
        </div>
        <div className="kpi">
          <small>Có tọa độ xác minh</small>
          <strong>{kpis.verifiedCoords}</strong>
        </div>
        <div className="kpi">
          <small>Chờ dịch/duyệt EN·KO·JA·ZH-CN</small>
          <strong>{kpis.pendingTrans}</strong>
        </div>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="admin-subform"
          style={{ display: "grid", gap: 8, marginBottom: 16 }}
        >
          <h4>Tạo hồ sơ điểm đến mới (không bịa dữ liệu trống)</h4>
          <div className="admin-grid-2">
            <input
              required
              placeholder="Tên điểm đến *"
              value={createForm.name}
              onChange={(e) =>
                setCreateForm((v) => ({ ...v, name: e.target.value }))
              }
            />
            <select
              value={createForm.province_id}
              onChange={(e) =>
                setCreateForm((v) => ({ ...v, province_id: e.target.value }))
              }
            >
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.id} · {u.name}
                </option>
              ))}
            </select>
          </div>
          <input
            required
            placeholder="Loại hình (vd: Di sản – kiến trúc) *"
            value={createForm.category}
            onChange={(e) =>
              setCreateForm((v) => ({ ...v, category: e.target.value }))
            }
          />
          <textarea
            required
            rows={2}
            placeholder="Mô tả ngắn (tiếng Việt) *"
            value={createForm.short_description}
            onChange={(e) =>
              setCreateForm((v) => ({
                ...v,
                short_description: e.target.value,
              }))
            }
          />
          <div className="admin-grid-2">
            <input
              placeholder="Địa chỉ (để trống nếu chưa xác minh)"
              value={createForm.address_text}
              onChange={(e) =>
                setCreateForm((v) => ({ ...v, address_text: e.target.value }))
              }
            />
            <input
              placeholder="Giờ mở cửa (để trống nếu chưa xác minh)"
              value={createForm.opening_hours}
              onChange={(e) =>
                setCreateForm((v) => ({ ...v, opening_hours: e.target.value }))
              }
            />
            <input
              placeholder="Giá vé (để trống nếu chưa xác minh)"
              value={createForm.ticket_price}
              onChange={(e) =>
                setCreateForm((v) => ({ ...v, ticket_price: e.target.value }))
              }
            />
            <input
              placeholder="Website chính thức (tùy chọn)"
              value={createForm.official_website}
              onChange={(e) =>
                setCreateForm((v) => ({
                  ...v,
                  official_website: e.target.value,
                }))
              }
            />
            <input
              placeholder="Vĩ độ (chỉ nhập nếu có nguồn xác minh)"
              value={createForm.latitude}
              onChange={(e) =>
                setCreateForm((v) => ({ ...v, latitude: e.target.value }))
              }
            />
            <input
              placeholder="Kinh độ (chỉ nhập nếu có nguồn xác minh)"
              value={createForm.longitude}
              onChange={(e) =>
                setCreateForm((v) => ({ ...v, longitude: e.target.value }))
              }
            />
          </div>
          <input
            placeholder="Nguồn tọa độ / nguồn tham chiếu chính thức"
            value={createForm.coordinate_source}
            onChange={(e) =>
              setCreateForm((v) => ({
                ...v,
                coordinate_source: e.target.value,
              }))
            }
          />
          <button className="btn-primary" type="submit">
            Lưu hồ sơ khởi tạo
          </button>
        </form>
      )}

      <div className="admin-filters">
        <input
          placeholder="Tìm theo tên, ID, tỉnh hiện hành hoặc tên tỉnh cũ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Lọc trạng thái"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">Tất cả trạng thái</option>
          <option value="draft_needs_local_verification">
            Đang cập nhật/Chờ xác minh
          </option>
          <option value="pending_review">Chờ quản trị viên duyệt</option>
          <option value="approved">Đã duyệt công khai</option>
          <option value="rejected">Từ chối</option>
        </select>
        <select
          aria-label="Lọc vùng"
          value={regionFilter}
          onChange={(e) => {
            setRegionFilter(e.target.value);
            setProvinceFilter("all");
          }}
        >
          <option value="Tất cả">Tất cả 6 vùng</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <select
          aria-label="Lọc tỉnh/thành"
          value={provinceFilter}
          onChange={(e) => setProvinceFilter(e.target.value)}
        >
          <option value="all">Tất cả 34 tỉnh/thành</option>
          {units
            .filter(
              (u) => regionFilter === "Tất cả" || u.region === regionFilter,
            )
            .map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
                {u.legacy_names_for_search.length > 0
                  ? ` (${u.legacy_names_for_search.join(", ")})`
                  : ""}
              </option>
            ))}
        </select>
      </div>

      {error && (
        <div className="notice" role="alert">
          {error}
        </div>
      )}
      {loading ? (
        <p className="subtle">Đang tải hồ sơ điểm đến…</p>
      ) : (
        <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
          {filteredProfiles.slice(0, 60).map((p) => {
            const statusLabel =
              DESTINATION_DATA_STATUS_LABELS[p.data_status]?.vi ??
              p.data_status;
            const approvedLangs = approvedLanguageCount(p);
            return (
              <div key={p.id} className="admin-dest-card">
                <div className="admin-dest-head">
                  <div>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <span
                        className={`tag ${
                          p.data_status === "approved"
                            ? "green"
                            : p.data_status === "rejected"
                              ? ""
                              : "gold"
                        }`}
                      >
                        {p.data_status === "approved" ? (
                          <CheckCircle2 size={11} />
                        ) : (
                          <Clock3 size={11} />
                        )}
                        {statusLabel}
                      </span>
                      <span className="tag">
                        {p.province_id} · {p.province_name}
                      </span>
                      <span className="tag">
                        <Globe size={10} /> {approvedLangs}/5 ngôn ngữ
                      </span>
                    </div>
                    <h4 style={{ margin: "6px 0 3px" }}>{p.name}</h4>
                    <small className="subtle">
                      {p.region} · {p.category} · ID: <code>{p.id}</code>
                    </small>
                  </div>
                </div>
                <p className="subtle" style={{ margin: "6px 0" }}>
                  {p.short_description}
                </p>
                <div className="admin-dest-meta">
                  <span>
                    Tọa độ:{" "}
                    <b>
                      {p.coordinates_status === "verified" &&
                      p.latitude !== null
                        ? `${p.latitude.toFixed(4)}, ${p.longitude?.toFixed(4)} (${p.coordinate_source ?? "đã xác minh"})`
                        : "Chưa cập nhật"}
                    </b>
                  </span>
                  <span>
                    Địa chỉ: <b>{p.address_text ?? "Chưa cập nhật"}</b>
                  </span>
                  <span>
                    Giờ mở cửa: <b>{p.opening_hours ?? "Chưa cập nhật"}</b>
                  </span>
                  <span>
                    Giá vé: <b>{p.ticket_price ?? "Chưa cập nhật"}</b>
                  </span>
                  <span>
                    Ảnh bản quyền: <b>{p.image_urls?.length ?? 0} ảnh</b>
                  </span>
                </div>

                <div className="admin-actions-row">
                  {p.data_status !== "approved" && (
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => handleReview(p.id, "approved")}
                    >
                      <CheckCircle2 size={13} /> Duyệt công khai
                    </button>
                  )}
                  {p.data_status === "approved" && (
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() =>
                        handleReview(p.id, "draft_needs_local_verification")
                      }
                    >
                      <ShieldAlert size={13} /> Đưa về chờ xác minh
                    </button>
                  )}
                  {p.data_status !== "rejected" && (
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => handleReview(p.id, "rejected")}
                    >
                      <XCircle size={13} /> Từ chối
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() =>
                      editingId === p.id ? setEditingId(null) : startEdit(p)
                    }
                  >
                    Sửa thông tin
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => {
                      if (coordTargetId === p.id) {
                        setCoordTargetId(null);
                      } else {
                        setCoordTargetId(p.id);
                        setCoordForm({
                          latitude:
                            p.latitude !== null ? String(p.latitude) : "",
                          longitude:
                            p.longitude !== null ? String(p.longitude) : "",
                          coordinate_source: p.coordinate_source ?? "",
                        });
                      }
                    }}
                  >
                    <MapPin size={13} /> Tọa độ
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() =>
                      setUploadTargetId(uploadTargetId === p.id ? null : p.id)
                    }
                  >
                    <ImagePlus size={13} /> Ảnh bản quyền
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() =>
                      transTargetId === p.id
                        ? setTransTargetId(null)
                        : openTranslations(p, "en")
                    }
                  >
                    <Globe size={13} /> Bản dịch
                  </button>
                </div>

                {editingId === p.id && (
                  <form
                    onSubmit={saveEdit}
                    className="admin-subform"
                    style={{ display: "grid", gap: 8, marginTop: 10 }}
                  >
                    <h5>Chỉnh sửa hồ sơ: {p.name}</h5>
                    <input
                      required
                      placeholder="Tên điểm đến"
                      value={editForm.name}
                      onChange={(e) =>
                        setEditForm((v) => ({ ...v, name: e.target.value }))
                      }
                    />
                    <input
                      required
                      placeholder="Loại hình"
                      value={editForm.category}
                      onChange={(e) =>
                        setEditForm((v) => ({ ...v, category: e.target.value }))
                      }
                    />
                    <textarea
                      required
                      rows={2}
                      placeholder="Mô tả ngắn"
                      value={editForm.short_description}
                      onChange={(e) =>
                        setEditForm((v) => ({
                          ...v,
                          short_description: e.target.value,
                        }))
                      }
                    />
                    <textarea
                      rows={2}
                      placeholder="Câu chuyện di sản (tùy chọn)"
                      value={editForm.story}
                      onChange={(e) =>
                        setEditForm((v) => ({ ...v, story: e.target.value }))
                      }
                    />
                    <div className="admin-grid-2">
                      <input
                        placeholder="Địa chỉ xác minh"
                        value={editForm.address_text}
                        onChange={(e) =>
                          setEditForm((v) => ({
                            ...v,
                            address_text: e.target.value,
                          }))
                        }
                      />
                      <input
                        placeholder="Giờ mở cửa"
                        value={editForm.opening_hours}
                        onChange={(e) =>
                          setEditForm((v) => ({
                            ...v,
                            opening_hours: e.target.value,
                          }))
                        }
                      />
                      <input
                        placeholder="Giá vé"
                        value={editForm.ticket_price}
                        onChange={(e) =>
                          setEditForm((v) => ({
                            ...v,
                            ticket_price: e.target.value,
                          }))
                        }
                      />
                      <input
                        placeholder="Website chính thức"
                        value={editForm.official_website}
                        onChange={(e) =>
                          setEditForm((v) => ({
                            ...v,
                            official_website: e.target.value,
                          }))
                        }
                      />
                      <input
                        placeholder="Số điện thoại"
                        value={editForm.phone}
                        onChange={(e) =>
                          setEditForm((v) => ({ ...v, phone: e.target.value }))
                        }
                      />
                      <input
                        placeholder="Ghi chú nguồn xác minh"
                        value={editForm.source_note}
                        onChange={(e) =>
                          setEditForm((v) => ({
                            ...v,
                            source_note: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn-primary" type="submit">
                        Lưu thay đổi
                      </button>
                      <button
                        className="btn-outline"
                        type="button"
                        onClick={() => setEditingId(null)}
                      >
                        Hủy
                      </button>
                    </div>
                  </form>
                )}

                {coordTargetId === p.id && (
                  <form
                    onSubmit={saveCoords}
                    className="admin-subform"
                    style={{ display: "grid", gap: 8, marginTop: 10 }}
                  >
                    <h5>Nhập tọa độ từ nguồn được xác minh</h5>
                    <div className="admin-grid-2">
                      <input
                        required
                        type="number"
                        step="any"
                        placeholder="Vĩ độ (Latitude)"
                        value={coordForm.latitude}
                        onChange={(e) =>
                          setCoordForm((v) => ({
                            ...v,
                            latitude: e.target.value,
                          }))
                        }
                      />
                      <input
                        required
                        type="number"
                        step="any"
                        placeholder="Kinh độ (Longitude)"
                        value={coordForm.longitude}
                        onChange={(e) =>
                          setCoordForm((v) => ({
                            ...v,
                            longitude: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <input
                      required
                      placeholder="Nguồn xác minh tọa độ (vd: OpenStreetMap way / Sở Du lịch)"
                      value={coordForm.coordinate_source}
                      onChange={(e) =>
                        setCoordForm((v) => ({
                          ...v,
                          coordinate_source: e.target.value,
                        }))
                      }
                    />
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn-primary" type="submit">
                        Xác nhận tọa độ
                      </button>
                      <button
                        className="btn-outline"
                        type="button"
                        onClick={() => setCoordTargetId(null)}
                      >
                        Đóng
                      </button>
                    </div>
                  </form>
                )}

                {uploadTargetId === p.id && (
                  <form
                    onSubmit={handleUploadImage}
                    className="admin-subform"
                    style={{ display: "grid", gap: 8, marginTop: 10 }}
                  >
                    <h5>Tải lên ảnh có bản quyền (JPG/PNG/WEBP, tối đa 5MB)</h5>
                    <input
                      required
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) =>
                        setUploadForm((v) => ({
                          ...v,
                          file: e.target.files?.[0] ?? null,
                        }))
                      }
                    />
                    <input
                      required
                      placeholder="Chủ sở hữu bản quyền / Giấy phép (vd: CC BY-SA 4.0 / Sở Du lịch)"
                      value={uploadForm.copyright}
                      onChange={(e) =>
                        setUploadForm((v) => ({
                          ...v,
                          copyright: e.target.value,
                        }))
                      }
                    />
                    <input
                      required
                      placeholder="Nguồn gốc ảnh / URL tham chiếu"
                      value={uploadForm.source}
                      onChange={(e) =>
                        setUploadForm((v) => ({ ...v, source: e.target.value }))
                      }
                    />
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn-primary" type="submit">
                        Tải ảnh lên
                      </button>
                      <button
                        className="btn-outline"
                        type="button"
                        onClick={() => setUploadTargetId(null)}
                      >
                        Đóng
                      </button>
                    </div>
                  </form>
                )}

                {transTargetId === p.id && (
                  <div
                    className="admin-subform"
                    style={{ display: "grid", gap: 8, marginTop: 10 }}
                  >
                    <h5>Quản lý bản dịch (mặc định pending cho tới khi duyệt)</h5>
                    <div className="filter-row" style={{ padding: 0 }}>
                      {TRANSLATION_TARGETS.map((item) => {
                        const st =
                          p.translations?.[item.key]?.status ?? "pending";
                        return (
                          <button
                            key={item.key}
                            type="button"
                            className={`filter-chip ${transLocale === item.key ? "active" : ""}`}
                            onClick={() => openTranslations(p, item.key)}
                          >
                            {item.label} · {st}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      placeholder={`Tên điểm đến (${transLocale.toUpperCase()})`}
                      value={transForm.name}
                      onChange={(e) =>
                        setTransForm((v) => ({ ...v, name: e.target.value }))
                      }
                    />
                    <textarea
                      rows={2}
                      placeholder={`Mô tả ngắn (${transLocale.toUpperCase()})`}
                      value={transForm.short_description}
                      onChange={(e) =>
                        setTransForm((v) => ({
                          ...v,
                          short_description: e.target.value,
                        }))
                      }
                    />
                    <textarea
                      rows={2}
                      placeholder={`Câu chuyện di sản (${transLocale.toUpperCase()}, tùy chọn)`}
                      value={transForm.story}
                      onChange={(e) =>
                        setTransForm((v) => ({ ...v, story: e.target.value }))
                      }
                    />
                    <input
                      placeholder={`Địa chỉ (${transLocale.toUpperCase()}, tùy chọn)`}
                      value={transForm.address_text}
                      onChange={(e) =>
                        setTransForm((v) => ({
                          ...v,
                          address_text: e.target.value,
                        }))
                      }
                    />
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => saveTranslation("draft")}
                      >
                        Lưu bản nháp
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => saveTranslation("approved")}
                      >
                        <CheckCircle2 size={13} /> Duyệt bản dịch{" "}
                        {transLocale.toUpperCase()}
                      </button>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => setTransTargetId(null)}
                      >
                        Đóng
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
          {filteredProfiles.length > 60 && (
            <p className="subtle">
              Đang hiển thị 60/{filteredProfiles.length} kết quả. Dùng bộ lọc
              tỉnh/vùng để thu hẹp.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
