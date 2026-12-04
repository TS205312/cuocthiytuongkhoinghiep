import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { importNationalDestinationsToDb } from "./data/import_national_102";

async function checkoutCart<T extends Record<string, unknown>>(
  db: PGlite,
  items: { productId: string; quantity: number }[],
) {
  await db.query("select * from public.set_my_cart($1::jsonb)", [
    JSON.stringify(items),
  ]);
  await db.exec(
    "reset role; select set_config('request.jwt.claim.sub','',false); set role service_role",
  );
  try {
    return await db.query<T>(
      "select * from public.checkout_my_cart($1,$2::jsonb)",
      [
        "00000000-0000-0000-0000-000000000001",
        JSON.stringify({
          name: "Mai Nguyen",
          phone: "0901234567",
          address: "12 Nguyen Hue, Hue",
        }),
      ],
    );
  } finally {
    await db.exec(
      "reset role; set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false)",
    );
  }
}

describe("Supabase schema and row-level security", () => {
  const db = new PGlite();
  beforeAll(async () => {
    await db.exec(`
   create role anon nologin;
   create role authenticated nologin;
   create role service_role nologin;
   create schema auth;
   create table auth.users(id uuid primary key, raw_user_meta_data jsonb not null default '{}');
   create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
   $$;
  `);
    for (const migration of [
      "0001_platform.sql",
      "0002_operations.sql",
      "0003_public_visibility_hardening.sql",
      "0004_marketplace_checkout.sql",
      "0005_persistent_carts.sql",
      "0006_national_destinations.sql",
    ]) {
      await db.exec(
        await readFile(
          resolve(process.cwd(), "supabase", "migrations", migration),
          "utf8",
        ),
      );
    }
    await db.exec(`grant usage on schema public to anon, authenticated;
   grant select on all tables in schema public to anon, authenticated;
   grant insert, update, delete on all tables in schema public to authenticated;`);
    await db.exec(`
   insert into auth.users(id) values
    ('00000000-0000-0000-0000-000000000001'),
    ('00000000-0000-0000-0000-000000000002'),
    ('00000000-0000-0000-0000-000000000003'),
    ('00000000-0000-0000-0000-000000000004');
   insert into public.businesses(id,owner_id,legal_name,display_name,verification_state) values
    ('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001','Pending Co','Pending Co','pending'),
    ('10000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002','Verified Co','Verified Co','verified');
   insert into public.stores(id,business_id,slug,name,status) values
    ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','pending-shop','Pending shop','published'),
    ('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002','verified-shop','Verified shop','published');
   insert into public.products(id,store_id,slug,name,price_vnd,status) values
    ('30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','pending-product','Pending product',100,'published'),
    ('30000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000002','verified-product','Verified product',100,'published'),
    ('30000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000002','member-draft','Member draft',100,'draft');
   insert into public.product_media(product_id,storage_path) values
    ('30000000-0000-0000-0000-000000000001','private/pending.jpg'),
    ('30000000-0000-0000-0000-000000000002','public/verified.jpg');
   insert into public.qr_codes(slug,entity_type,entity_id,active) values
    ('pending-product-qr','product','30000000-0000-0000-0000-000000000001',true),
    ('verified-product-qr','product','30000000-0000-0000-0000-000000000002',true);
   insert into public.advertisements(id,business_id,title,status) values
    ('40000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Pending ad','published'),
    ('40000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002','Verified ad','published');
   insert into public.business_members(business_id,user_id,member_role,approved_at) values
    ('10000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000003','catalog_editor',now());
  `);
  });
  afterAll(async () => {
    await db.close();
  });

  it("applies all three migrations and the seed without schema errors", async () => {
    await db.exec(
      await readFile(resolve(process.cwd(), "supabase", "seed.sql"), "utf8"),
    );
    const { rows } = await db.query<{ count: string }>(
      "select count(*)::text as count from public.categories",
    );
    expect(Number(rows[0].count)).toBeGreaterThan(0);
  });

  it("does not expose products, stores, media, ads, or QR for unverified businesses", async () => {
    await db.exec("set role anon");
    try {
      const productsResult = await db.query<{ slug: string }>(
        "select slug from public.products order by slug",
      );
      const storesResult = await db.query<{ slug: string }>(
        "select slug from public.stores order by slug",
      );
      const mediaResult = await db.query<{ storage_path: string }>(
        "select storage_path from public.product_media order by storage_path",
      );
      const adsResult = await db.query<{ title: string }>(
        "select title from public.advertisements order by title",
      );
      const qrResult = await db.query<{ slug: string }>(
        "select slug from public.qr_codes order by slug",
      );
      expect(productsResult.rows.map((row) => row.slug)).toEqual([
        "verified-product",
      ]);
      expect(storesResult.rows.map((row) => row.slug)).toEqual([
        "verified-shop",
      ]);
      expect(mediaResult.rows.map((row) => row.storage_path)).toEqual([
        "public/verified.jpg",
      ]);
      expect(adsResult.rows.map((row) => row.title)).toEqual(["Verified ad"]);
      expect(qrResult.rows.map((row) => row.slug)).toEqual([
        "verified-product-qr",
      ]);
    } finally {
      await db.exec("reset role");
    }
  });

  it("gives approved catalog editors access to their business draft but not publish permission", async () => {
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false)",
    );
    try {
      const { rows } = await db.query<{ slug: string }>(
        "select slug from public.products where slug='member-draft'",
      );
      expect(rows).toHaveLength(1);
      await db.query(
        "update public.products set description='Updated by approved editor' where slug='member-draft'",
      );
      await expect(
        db.query(
          "update public.products set status='published' where slug='member-draft'",
        ),
      ).rejects.toThrow();
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
  });

  it("creates orders from database prices and reserves stock atomically", async () => {
    await db.exec(
      "update public.products set stock_count=5,price_vnd=125000 where slug='verified-product'",
    );
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false)",
    );
    let created: {
      order_id: string;
      merchant_reference: string;
      amount_vnd: number;
    }[] = [];
    try {
      const result = await checkoutCart<{
        order_id: string;
        merchant_reference: string;
        amount_vnd: number;
      }>(db, [
        { productId: "30000000-0000-0000-0000-000000000002", quantity: 2 },
      ]);
      created = result.rows;
      expect(result.rows[0].amount_vnd).toBe(250000);
      const { rows } = await db.query<{ stock_count: number }>(
        "select stock_count from public.products where id='30000000-0000-0000-0000-000000000002'",
      );
      expect(rows[0].stock_count).toBe(3);
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
    expect(created).toHaveLength(1);
  });

  it("rejects overselling without changing inventory", async () => {
    await db.exec(
      "update public.products set stock_count=1 where slug='verified-product'",
    );
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false)",
    );
    try {
      await expect(
        checkoutCart(db, [
          { productId: "30000000-0000-0000-0000-000000000002", quantity: 2 },
        ]),
      ).rejects.toThrow();
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
    const { rows } = await db.query<{ stock_count: number }>(
      "select stock_count from public.products where id='30000000-0000-0000-0000-000000000002'",
    );
    expect(rows[0].stock_count).toBe(1);
  });

  it("uses signed server callback result once and ignores duplicate IPN", async () => {
    await db.exec(
      "update public.products set stock_count=3 where slug='verified-product'",
    );
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false)",
    );
    let reference = "",
      orderId = "";
    try {
      const { rows } = await checkoutCart<{
        order_id: string;
        merchant_reference: string;
      }>(db, [
        { productId: "30000000-0000-0000-0000-000000000002", quantity: 1 },
      ]);
      reference = rows[0].merchant_reference;
      orderId = rows[0].order_id;
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
    await db.exec("set role service_role");
    try {
      const { rows } = await db.query<{ apply_vnpay_result: string }>(
        "select public.apply_vnpay_result($1,125000,true,'VNPAY-123','{}'::jsonb)",
        [reference],
      );
      expect(rows[0].apply_vnpay_result).toBe("CONFIRMED");
      const duplicate = await db.query<{ apply_vnpay_result: string }>(
        "select public.apply_vnpay_result($1,125000,true,'VNPAY-123','{}'::jsonb)",
        [reference],
      );
      expect(duplicate.rows[0].apply_vnpay_result).toBe("ALREADY_CONFIRMED");
    } finally {
      await db.exec("reset role");
    }
    const { rows: orderRows } = await db.query<{ state: string }>(
      "select state from public.orders where id=$1",
      [orderId],
    );
    expect(orderRows[0].state).toBe("paid");
  });

  it("restores the reservation when the payment provider reports failure", async () => {
    await db.exec(
      "update public.products set stock_count=2,price_vnd=125000 where slug='verified-product'",
    );
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false)",
    );
    let reference = "";
    try {
      const { rows } = await checkoutCart<{
        order_id: string;
        merchant_reference: string;
      }>(db, [
        { productId: "30000000-0000-0000-0000-000000000002", quantity: 1 },
      ]);
      reference = rows[0].merchant_reference;
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
    await db.exec("set role service_role");
    try {
      const { rows } = await db.query<{ apply_vnpay_result: string }>(
        "select public.apply_vnpay_result($1,125000,false,'VNPAY-FAIL','{}'::jsonb)",
        [reference],
      );
      expect(rows[0].apply_vnpay_result).toBe("PAYMENT_FAILED");
    } finally {
      await db.exec("reset role");
    }
    const { rows } = await db.query<{ stock_count: number }>(
      "select stock_count from public.products where slug='verified-product'",
    );
    expect(rows[0].stock_count).toBe(2);
  });

  it("cancels pending customer orders once and releases inventory", async () => {
    await db.exec(
      "update public.products set stock_count=2,price_vnd=125000 where slug='verified-product'",
    );
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false)",
    );
    let orderId = "";
    try {
      const { rows } = await checkoutCart<{
        order_id: string;
        merchant_reference: string;
      }>(db, [
        { productId: "30000000-0000-0000-0000-000000000002", quantity: 1 },
      ]);
      orderId = rows[0].order_id;
      const first = await db.query<{ cancel_marketplace_order: boolean }>(
        "select public.cancel_marketplace_order($1)",
        [orderId],
      );
      const second = await db.query<{ cancel_marketplace_order: boolean }>(
        "select public.cancel_marketplace_order($1)",
        [orderId],
      );
      expect(first.rows[0].cancel_marketplace_order).toBe(true);
      expect(second.rows[0].cancel_marketplace_order).toBe(false);
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
    const { rows: stock } = await db.query<{ stock_count: number }>(
      "select stock_count from public.products where slug='verified-product'",
    );
    const { rows: groups } = await db.query<{ state: string }>(
      "select state from public.store_orders where order_id=$1",
      [orderId],
    );
    expect(stock[0].stock_count).toBe(2);
    expect(groups[0].state).toBe("cancelled");
  });

  it("lets the seller fulfill only paid store orders", async () => {
    await db.exec(`
   insert into public.businesses(id,owner_id,legal_name,display_name,verification_state) values('10000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000003','Third Seller','Third Seller','verified');
   insert into public.stores(id,business_id,slug,name,status) values('20000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000003','third-shop','Third Shop','published');
   insert into public.products(id,store_id,slug,name,price_vnd,stock_count,status) values('30000000-0000-0000-0000-000000000004','20000000-0000-0000-0000-000000000003','third-product','Third product',700,2,'published');
  `);
    await db.exec(
      "update public.products set stock_count=2,price_vnd=125000 where slug='verified-product'",
    );
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false)",
    );
    let orderId = "";
    try {
      const { rows } = await checkoutCart<{
        order_id: string;
        merchant_reference: string;
      }>(db, [
        { productId: "30000000-0000-0000-0000-000000000002", quantity: 1 },
        { productId: "30000000-0000-0000-0000-000000000004", quantity: 1 },
      ]);
      orderId = rows[0].order_id;
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false); set role service_role",
      );
      await db.query(
        "select public.apply_vnpay_result($1,125700,true,'VNPAY-PAID','{}'::jsonb)",
        [rows[0].merchant_reference],
      );
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
    const { rows: storeOrders } = await db.query<{
      id: string;
      store_id: string;
    }>(
      "select id,store_id from public.store_orders where order_id=$1 order by store_id",
      [orderId],
    );
    expect(storeOrders).toHaveLength(2);
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false)",
    );
    try {
      const { rows: sellerGroups } = await db.query<{ id: string }>(
        "select id from public.store_orders where order_id=$1",
        [orderId],
      );
      const { rows: sellerItems } = await db.query<{
        id: string;
        product_name_snapshot: string;
      }>(
        "select id,product_name_snapshot from public.order_items where order_id=$1",
        [orderId],
      );
      expect(sellerGroups).toHaveLength(1);
      expect(sellerItems).toHaveLength(1);
      await db.query(
        "select public.update_store_order_state($1,'processing')",
        [sellerGroups[0].id],
      );
      await expect(
        db.query("select public.update_store_order_state($1,'delivered')", [
          sellerGroups[0].id,
        ]),
      ).rejects.toThrow();
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
    const { rows: states } = await db.query<{ state: string }>(
      "select state from public.store_orders where id=$1",
      [storeOrders[0].id],
    );
    expect(states[0].state).toBe("processing");
    const { rows: parentState } = await db.query<{ state: string }>(
      "select state from public.orders where id=$1",
      [orderId],
    );
    expect(parentState[0].state).toBe("processing");
  });

  it("registers a pending seller and restricts verification to administrators", async () => {
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false)",
    );
    let businessId = "";
    try {
      const { rows } = await db.query<{ register_merchant_business: string }>(
        "select public.register_merchant_business('Craft Cooperative','Craft Cooperative','Craft Shop','craft-shop-hue','seller@example.com')",
      );
      businessId = rows[0].register_merchant_business;
      await expect(
        db.query(
          "select public.review_marketplace_listing('business',$1,true)",
          [businessId],
        ),
      ).rejects.toThrow();
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
    await db.exec(
      "insert into public.user_roles(user_id,role) values('00000000-0000-0000-0000-000000000004','admin')",
    );
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false)",
    );
    try {
      await db.query(
        "select public.review_marketplace_listing('business',$1,true)",
        [businessId],
      );
      const { rows } = await db.query<{ verification_state: string }>(
        "select verification_state from public.businesses where id=$1",
        [businessId],
      );
      expect(rows[0].verification_state).toBe("verified");
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
    const { rows: stores } = await db.query<{ status: string }>(
      "select status from public.stores where business_id=$1",
      [businessId],
    );
    expect(stores[0].status).toBe("draft");
  });

  it("lets an approved catalog editor update listing details and stock without changing review state", async () => {
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false)",
    );
    try {
      await db.query(
        "select public.update_own_product($1,'Verified product','Seller updated details','Hue',150000,9)",
        ["30000000-0000-0000-0000-000000000002"],
      );
      await expect(
        db.query("select public.update_own_product($1,'Hijacked','', '',1,1)", [
          "30000000-0000-0000-0000-000000000001",
        ]),
      ).rejects.toThrow();
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
    const { rows } = await db.query<{
      stock_count: number;
      price_vnd: number;
      status: string;
    }>(
      "select stock_count,price_vnd,status from public.products where id='30000000-0000-0000-0000-000000000002'",
    );
    expect(rows[0]).toMatchObject({
      stock_count: 9,
      price_vnd: 150000,
      status: "published",
    });
  });

  it("persists an authenticated cart and clears it atomically when order creation succeeds", async () => {
    await db.exec(
      "update public.products set stock_count=3,price_vnd=125000 where slug='verified-product'",
    );
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false)",
    );
    try {
      await db.query(
        'select * from public.set_my_cart(\'[{"productId":"30000000-0000-0000-0000-000000000002","quantity":2}]\'::jsonb)',
      );
      await expect(
        db.query(
          'select * from public.set_my_cart(\'[{"productId":"30000000-0000-0000-0000-000000000002","quantity":4}]\'::jsonb)',
        ),
      ).rejects.toThrow();
      const before = await db.query<{ quantity: number }>(
        "select quantity from public.cart_items where user_id='00000000-0000-0000-0000-000000000001'",
      );
      expect(before.rows[0].quantity).toBe(2);
      await checkoutCart(db, [
        { productId: "30000000-0000-0000-0000-000000000002", quantity: 2 },
      ]);
      const after = await db.query(
        "select product_id from public.cart_items where user_id='00000000-0000-0000-0000-000000000001'",
      );
      expect(after.rows).toHaveLength(0);
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
    const { rows: stock } = await db.query<{ stock_count: number }>(
      "select stock_count from public.products where slug='verified-product'",
    );
    expect(stock[0].stock_count).toBe(1);
  });

  it("does not let browser-authenticated users invoke privileged order creation", async () => {
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false)",
    );
    try {
      await expect(
        db.query(
          "select * from public.create_marketplace_order('[]'::jsonb,'{}'::jsonb)",
        ),
      ).rejects.toThrow();
      await expect(
        db.query(
          "select * from public.checkout_my_cart('00000000-0000-0000-0000-000000000001','{}'::jsonb)",
        ),
      ).rejects.toThrow();
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }
  });

  it("imports 34 units and 102 profiles safely, enforces draft RLS, and preserves Hue records", async () => {
    const report = await importNationalDestinationsToDb(db);
    expect(report.dbUnitsUpserted).toBe(34);
    expect(report.backupSnapshotId).toBeTruthy();

    const { rows: hueSites } = await db.query<{ slug: string }>(
      "select slug from public.heritage_sites order by slug",
    );
    expect(hueSites.map((s) => s.slug)).toEqual([
      "imperial-city-hue",
      "thien-mu-pagoda-hue",
    ]);

    // Anon sees all 34 administrative units, approved profiles only, and zero drafts
    await db.exec("set role anon");
    try {
      const { rows: unitRows } = await db.query<{ count: string }>(
        "select count(*)::text as count from public.administrative_units",
      );
      expect(Number(unitRows[0].count)).toBe(34);

      const { rows: publicDrafts } = await db.query<{ id: string }>(
        "select id from public.destination_profiles where data_status = 'draft_needs_local_verification'",
      );
      expect(publicDrafts).toHaveLength(0);

      const { rows: publicApproved } = await db.query<{ id: string }>(
        "select id from public.destination_profiles where data_status = 'approved'",
      );
      expect(publicApproved.some((r) => r.id === "imperial-city")).toBe(true);
    } finally {
      await db.exec("reset role");
    }

    // Admin/editor can verify coordinates with source, approve profiles, and approve translations
    await db.exec(
      "set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false)",
    );
    try {
      await expect(
        db.query(
          "select * from public.verify_destination_coordinates('vn-10-d01', 22.852, 106.723, '')",
        ),
      ).rejects.toThrow();

      await db.query(
        "select * from public.verify_destination_coordinates('vn-10-d01', 22.852, 106.723, 'OpenStreetMap verified')",
      );
      await expect(
        db.query(
          "select * from public.save_destination_translation('vn-10-d01', 'en', 'approved', '', '')",
        ),
      ).rejects.toThrow();

      const { rows: transUpdated } = await db.query<{
        translation_status: string;
      }>(
        "select translation_status from public.save_destination_translation('vn-10-d01', 'en', 'approved', 'Ban Gioc Waterfall', 'Scenic border waterfall in Cao Bang.', null, null)",
      );
      expect(transUpdated[0].translation_status).toBe(
        "partial_translations_approved",
      );

      await db.query(
        "select * from public.review_destination_profile('vn-10-d01', 'approved', 'Verified by local tourism board')",
      );
    } finally {
      await db.exec(
        "reset role; select set_config('request.jwt.claim.sub','',false)",
      );
    }

    await db.exec("set role anon");
    try {
      const { rows } = await db.query<{ id: string }>(
        "select id from public.destination_profiles where id = 'vn-10-d01'",
      );
      expect(rows).toHaveLength(1);
    } finally {
      await db.exec("reset role");
    }
  });
});
