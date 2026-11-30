-- Orders are created atomically from server validated product ids and quantities.
alter table public.orders add column if not exists expires_at timestamptz not null default (now() + interval '20 minutes');
alter table public.orders add column if not exists updated_at timestamptz not null default now();
alter table public.payments add column if not exists provider_transaction_ref text;
alter table public.payments add column if not exists callback_payload jsonb not null default '{}';
create unique index if not exists payments_provider_transaction_ref_idx on public.payments(provider,provider_transaction_ref) where provider_transaction_ref is not null;

create table public.store_orders(
 id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade,
 store_id uuid not null references public.stores(id), state text not null default 'pending_payment' check(state in ('pending_payment','paid','processing','shipped','delivered','cancelled')),
 subtotal_vnd bigint not null check(subtotal_vnd>=0), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(order_id,store_id)
);
alter table public.order_items add column if not exists store_order_id uuid references public.store_orders(id);
create index store_orders_store_created_idx on public.store_orders(store_id,created_at desc);
alter table public.store_orders enable row level security;
create or replace function public.can_read_order(target_order uuid)
returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.orders o where o.id=target_order and (o.customer_id=auth.uid() or public.is_admin()))
  or exists(select 1 from public.store_orders so join public.stores s on s.id=so.store_id where so.order_id=target_order and public.can_manage_business(s.business_id,array['owner','manager','fulfillment']))
$$;
create or replace function public.can_read_store_order(target_store_order uuid)
returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.store_orders so join public.orders o on o.id=so.order_id where so.id=target_store_order and (o.customer_id=auth.uid() or public.is_admin()))
  or exists(select 1 from public.store_orders so join public.stores s on s.id=so.store_id where so.id=target_store_order and public.can_manage_business(s.business_id,array['owner','manager','fulfillment']))
$$;
create or replace function public.can_read_order_item(target_order uuid,target_store_order uuid)
returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.orders o where o.id=target_order and (o.customer_id=auth.uid() or public.is_admin()))
  or exists(select 1 from public.store_orders so join public.stores s on s.id=so.store_id where so.id=target_store_order and so.order_id=target_order and public.can_manage_business(s.business_id,array['owner','manager','fulfillment']))
$$;
revoke all on function public.can_read_order(uuid),public.can_read_store_order(uuid),public.can_read_order_item(uuid,uuid) from public,anon;
grant execute on function public.can_read_order(uuid),public.can_read_store_order(uuid),public.can_read_order_item(uuid,uuid) to authenticated;
create policy store_orders_visible on public.store_orders for select to authenticated using(public.can_read_store_order(id));
grant select on public.store_orders to authenticated;

drop policy if exists orders_customer_read on public.orders;
create policy orders_customer_or_seller_read on public.orders for select to authenticated using(public.can_read_order(id));
drop policy if exists order_items_customer_read on public.order_items;
create policy order_items_customer_or_seller_read on public.order_items for select to authenticated using(public.can_read_order_item(order_id,store_order_id));

create or replace function public.create_marketplace_order(lines jsonb, address jsonb)
returns table(order_id uuid, merchant_reference text, amount_vnd bigint, expires_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid(); oid uuid := gen_random_uuid(); ref text := 'CV' || upper(replace(oid::text,'-',''));
  line jsonb; pid uuid; qty int; p record; total bigint := 0; store_total bigint; soid uuid; exp timestamptz := now()+interval '20 minutes';
begin
  if uid is null then raise exception 'authentication_required'; end if;
  if jsonb_typeof(lines) <> 'array' or jsonb_array_length(lines) not between 1 and 30 then raise exception 'invalid_cart'; end if;
  if jsonb_typeof(address) <> 'object' or length(coalesce(address->>'name','')) not between 2 and 120 or length(coalesce(address->>'phone','')) not between 8 and 30 or length(coalesce(address->>'address','')) not between 5 and 500 then raise exception 'invalid_shipping_address'; end if;
  if exists(select 1 from jsonb_array_elements(lines) x group by (x->>'productId') having count(*)>1) then raise exception 'duplicate_product'; end if;
  -- Expire old reservations before accepting new stock.
  for p in select o.id from public.orders o join public.payments pay on pay.order_id=o.id where o.state='pending_payment' and o.expires_at<=now() and pay.status in ('created','pending') for update of o loop
    update public.products pr set stock_count=pr.stock_count+oi.quantity from public.order_items oi where oi.order_id=p.id and oi.product_id=pr.id;
    update public.orders set state='cancelled',updated_at=now() where id=p.id;
    update public.payments set status='failed' where payments.order_id=p.id and status in ('created','pending');
    update public.store_orders set state='cancelled',updated_at=now() where store_orders.order_id=p.id;
  end loop;
  -- Lock every requested product row; price, publication and seller state come only from DB.
  for line in select value from jsonb_array_elements(lines) order by value->>'productId' loop
    begin pid := (line->>'productId')::uuid; qty := (line->>'quantity')::int; exception when others then raise exception 'invalid_cart_line'; end;
    if qty is null or qty not between 1 and 99 then raise exception 'invalid_quantity'; end if;
    select pr.id,pr.name,pr.price_vnd,pr.stock_count,pr.store_id into p from public.products pr where pr.id=pid and pr.status='published' and public.is_store_public(pr.store_id) for update;
    if not found then raise exception 'product_unavailable'; end if;
    if p.stock_count<qty then raise exception 'insufficient_stock'; end if;
    update public.products set stock_count=stock_count-qty,updated_at=now() where id=pid;
    total := total+p.price_vnd*qty;
  end loop;
  insert into public.orders(id,customer_id,state,subtotal_vnd,shipping_vnd,total_vnd,shipping_address,expires_at)
    values(oid,uid,'pending_payment',total,0,total,address,exp);
  for p in select pr.id,pr.name,pr.price_vnd,pr.store_id, (x.value->>'quantity')::int as quantity
      from jsonb_array_elements(lines) x join public.products pr on pr.id=(x.value->>'productId')::uuid order by pr.store_id loop
    select so.id into soid from public.store_orders so where so.order_id=oid and so.store_id=p.store_id;
    if soid is null then
      select sum((x.value->>'quantity')::int*pr.price_vnd) into store_total from jsonb_array_elements(lines) x join public.products pr on pr.id=(x.value->>'productId')::uuid where pr.store_id=p.store_id;
      insert into public.store_orders(order_id,store_id,state,subtotal_vnd) values(oid,p.store_id,'pending_payment',store_total) returning id into soid;
    end if;
    insert into public.order_items(order_id,store_order_id,product_id,product_name_snapshot,unit_price_vnd,quantity)
      values(oid,soid,p.id,p.name,p.price_vnd,p.quantity);
  end loop;
  insert into public.payments(order_id,provider,provider_ref,status,amount_vnd) values(oid,'vnpay',ref,'pending',total);
  return query select oid,ref,total,exp;
end $$;
revoke all on function public.create_marketplace_order(jsonb,jsonb) from public,anon;
grant execute on function public.create_marketplace_order(jsonb,jsonb) to authenticated;

create or replace function public.cancel_marketplace_order(target_order uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare o public.orders%rowtype;
begin
 select * into o from public.orders where id=target_order for update;
 if not found or o.customer_id<>auth.uid() then raise exception 'order_not_found'; end if;
 if o.state<>'pending_payment' then return false; end if;
 update public.products p set stock_count=p.stock_count+i.quantity,updated_at=now() from public.order_items i where i.order_id=o.id and i.product_id=p.id;
 update public.orders set state='cancelled',updated_at=now() where id=o.id;
 update public.payments set status='failed' where payments.order_id=o.id and status in ('created','pending');
 update public.store_orders set state='cancelled',updated_at=now() where store_orders.order_id=o.id;
 return true;
end $$;
revoke all on function public.cancel_marketplace_order(uuid) from public,anon;
grant execute on function public.cancel_marketplace_order(uuid) to authenticated;

create or replace function public.apply_vnpay_result(merchant_ref text, paid_amount bigint, succeeded boolean, transaction_ref text, payload jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare pay public.payments%rowtype; o public.orders%rowtype;
begin
 select * into pay from public.payments where provider='vnpay' and provider_ref=merchant_ref for update;
 if not found then return 'ORDER_NOT_FOUND'; end if;
 select * into o from public.orders where id=pay.order_id for update;
 if paid_amount<>pay.amount_vnd or paid_amount<>o.total_vnd then return 'INVALID_AMOUNT'; end if;
 if pay.status='succeeded' then return 'ALREADY_CONFIRMED'; end if;
 if o.state<>'pending_payment' then return 'ORDER_EXPIRED'; end if;
 if o.expires_at<=now() then
   update public.products p set stock_count=p.stock_count+i.quantity,updated_at=now() from public.order_items i where i.order_id=o.id and i.product_id=p.id;
   update public.orders set state='cancelled',updated_at=now() where id=o.id;
   update public.payments set status='failed',callback_payload=payload where id=pay.id;
   update public.store_orders set state='cancelled',updated_at=now() where store_orders.order_id=o.id;
   return 'ORDER_EXPIRED';
 end if;
 if succeeded then
   update public.payments set status='succeeded',verified_at=now(),provider_transaction_ref=transaction_ref,callback_payload=payload where id=pay.id;
   update public.orders set state='paid',updated_at=now() where id=o.id;
   update public.store_orders set state='paid',updated_at=now() where order_id=o.id;
   insert into public.order_status_history(order_id,old_state,new_state,actor_id,note) values(o.id,'pending_payment','paid',null,'Verified VNPay IPN');
   return 'CONFIRMED';
 else
   update public.products p set stock_count=p.stock_count+i.quantity,updated_at=now() from public.order_items i where i.order_id=o.id and i.product_id=p.id;
   update public.payments set status='failed',callback_payload=payload where id=pay.id;
   update public.orders set state='cancelled',updated_at=now() where id=o.id;
   update public.store_orders set state='cancelled',updated_at=now() where order_id=o.id;
   return 'PAYMENT_FAILED';
 end if;
end $$;
revoke all on function public.apply_vnpay_result(text,bigint,boolean,text,jsonb) from public,anon,authenticated;
grant execute on function public.apply_vnpay_result(text,bigint,boolean,text,jsonb) to service_role;

create or replace function public.update_store_order_state(target_store_order uuid, next_state text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare so public.store_orders%rowtype; parent public.orders%rowtype; derived public.order_state;
begin
 select * into so from public.store_orders where id=target_store_order for update;
 if not found or not exists(select 1 from public.stores s where s.id=so.store_id and public.can_manage_business(s.business_id,array['owner','manager','fulfillment'])) then raise exception 'not_authorized'; end if;
 if not ((so.state='paid' and next_state='processing') or (so.state='processing' and next_state='shipped') or (so.state='shipped' and next_state='delivered')) then raise exception 'invalid_state_transition'; end if;
 update public.store_orders set state=next_state,updated_at=now() where id=so.id;
 select * into parent from public.orders where id=so.order_id for update;
 if not exists(select 1 from public.store_orders where order_id=so.order_id and state<>'delivered') then derived:='delivered';
 elsif not exists(select 1 from public.store_orders where order_id=so.order_id and state not in ('shipped','delivered')) then derived:='shipped';
 elsif exists(select 1 from public.store_orders where order_id=so.order_id and state in ('processing','shipped','delivered')) then derived:='processing';
 else derived:='paid'; end if;
 if parent.state is distinct from derived then
  update public.orders set state=derived,updated_at=now() where id=parent.id;
  insert into public.order_status_history(order_id,old_state,new_state,actor_id,note) values(parent.id,parent.state,derived,auth.uid(),'Seller fulfillment update');
 end if;
 return true;
end $$;
revoke all on function public.update_store_order_state(uuid,text) from public,anon;
grant execute on function public.update_store_order_state(uuid,text) to authenticated;

create or replace function public.review_marketplace_listing(entity_kind text,target_id uuid,approved boolean)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
 if not public.is_admin() then raise exception 'admin_required'; end if;
 if entity_kind='business' then
  update public.businesses set verification_state=case when approved then 'verified' else 'rejected' end where id=target_id and verification_state='pending';
 elsif entity_kind='store' then
  update public.stores set status=case when approved then 'published'::public.publish_state else 'archived'::public.publish_state end,verified_at=case when approved then now() else null end where id=target_id and status='pending_review' and (not approved or public.is_business_verified(business_id));
 elsif entity_kind='product' then
  update public.products set status=case when approved then 'published'::public.publish_state else 'archived'::public.publish_state end,updated_at=now() where id=target_id and status='pending_review' and (not approved or public.is_store_public(store_id));
 else raise exception 'invalid_review_target'; end if;
 if not found then raise exception 'listing_not_pending_or_parent_unverified'; end if;
 return true;
end $$;
revoke all on function public.review_marketplace_listing(text,uuid,boolean) from public,anon;
grant execute on function public.review_marketplace_listing(text,uuid,boolean) to authenticated;

create or replace function public.register_merchant_business(legal text,display text,store_name text,store_slug text,contact text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare uid uuid:=auth.uid(); bid uuid:=gen_random_uuid();
begin
 if uid is null then raise exception 'authentication_required'; end if;
 if length(trim(legal)) not between 2 and 160 or length(trim(display)) not between 2 and 120 or length(trim(store_name)) not between 2 and 120 or store_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or length(store_slug)>80 or length(coalesce(contact,''))>254 then raise exception 'invalid_business_details'; end if;
 if exists(select 1 from public.businesses where owner_id=uid) then raise exception 'business_already_registered'; end if;
 insert into public.businesses(id,owner_id,legal_name,display_name,contact_email) values(bid,uid,trim(legal),trim(display),nullif(trim(contact),''));
 insert into public.stores(business_id,slug,name,status) values(bid,store_slug,trim(store_name),'draft');
 return bid;
end $$;
revoke all on function public.register_merchant_business(text,text,text,text,text) from public,anon;
grant execute on function public.register_merchant_business(text,text,text,text,text) to authenticated;

create or replace function public.update_own_product(target_product uuid,product_name text,product_description text,product_origin text,price_vnd bigint,stock_count int)
returns public.products language plpgsql security definer set search_path = '' as $$
declare existing public.products%rowtype; updated public.products%rowtype;
begin
 select p.* into existing from public.products p join public.stores s on s.id=p.store_id
 where p.id=target_product and public.can_manage_business(s.business_id,array['owner','manager','catalog_editor']) for update of p;
 if not found then raise exception 'product_not_found_or_not_authorized'; end if;
 if length(trim(product_name)) not between 1 and 160 or length(coalesce(product_description,''))>5000 or length(coalesce(product_origin,''))>240 or price_vnd<0 or stock_count<0 or stock_count>1000000 then raise exception 'invalid_product'; end if;
 update public.products set name=trim(product_name),description=nullif(product_description,''),origin=nullif(product_origin,''),price_vnd=update_own_product.price_vnd,stock_count=update_own_product.stock_count,updated_at=now()
 where id=target_product returning * into updated;
 return updated;
end $$;
revoke all on function public.update_own_product(uuid,text,text,text,bigint,int) from public,anon;
grant execute on function public.update_own_product(uuid,text,text,text,bigint,int) to authenticated;
