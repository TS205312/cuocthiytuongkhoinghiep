import { NextResponse } from "next/server";
import { userSupabase } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export async function GET() {
  const supabase = await userSupabase();
  if (!supabase) return NextResponse.json({ configured: false, products: [] });
  const { data, error } = await supabase
    .from("products")
    .select(
      "id,name,description,price_vnd,origin,stock_count,category_id,categories(name,slug),stores(name,status,businesses(display_name,verification_state)),product_media(storage_path,alt_text,sort_order)",
    )
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error)
    return NextResponse.json(
      { configured: true, error: "Không tải được danh mục sản phẩm." },
      { status: 503 },
    );
  const bucket = process.env.SUPABASE_PRODUCT_MEDIA_BUCKET ?? "product-media";
  const products = (data ?? []).map((p) => {
    const media = [...(p.product_media ?? [])].sort(
      (a, b) => a.sort_order - b.sort_order,
    )[0];
    const store = Array.isArray(p.stores) ? p.stores[0] : p.stores;
    const business = Array.isArray(store?.businesses)
      ? store.businesses[0]
      : store?.businesses;
    const category = Array.isArray(p.categories)
      ? p.categories[0]
      : p.categories;
    const image = media?.storage_path
      ? media.storage_path.startsWith("http")
        ? media.storage_path
        : supabase.storage.from(bucket).getPublicUrl(media.storage_path).data
            .publicUrl
      : "/marketplace-placeholder.svg";
    return {
      id: p.id,
      name: p.name,
      description: p.description ?? "",
      store: store?.name ?? business?.display_name ?? "Store",
      price: Number(p.price_vnd),
      origin: p.origin ?? "",
      stock: Number(p.stock_count),
      category: category?.name ?? "Product",
      categorySlug: category?.slug ?? "",
      image,
      verified: business?.verification_state === "verified",
    };
  });
  return NextResponse.json({ configured: true, products });
}
