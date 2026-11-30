create table public.cart_items(
 user_id uuid not null references auth.users(id) on delete cascade,
 product_id uuid not null references public.products(id) on delete cascade,
 quantity int not null check(quantity between 1 and 99),
 updated_at timestamptz not null default now(),
 primary key(user_id,product_id)
);
create index cart_items_user_updated_idx on public.cart_items(user_id,updated_at desc);
alter table public.cart_items enable row level security;
create policy cart_items_read_self on public.cart_items for select to authenticated using(user_id=auth.uid());
grant select on public.cart_items to authenticated;

create or replace function public.set_my_cart(items jsonb)
returns table(product_id uuid,quantity int)
language plpgsql security definer set search_path = '' as $$
declare uid uuid:=auth.uid(); item jsonb; pid uuid; qty int;
begin
 if uid is null then raise exception 'authentication_required'; end if;
 if items is null or jsonb_typeof(items) is distinct from 'array' then raise exception 'invalid_cart'; end if;
 if jsonb_array_length(items)>30 then raise exception 'cart_too_large'; end if;
 if exists(select 1 from jsonb_array_elements(items) x group by x->>'productId' having count(*)>1) then raise exception 'duplicate_product'; end if;
 for item in select value from jsonb_array_elements(items) order by value->>'productId' loop
  begin pid:=(item->>'productId')::uuid; qty:=(item->>'quantity')::int; exception when others then raise exception 'invalid_cart_line'; end;
  if pid is null or qty is null or qty not between 1 and 99 then raise exception 'invalid_cart_line'; end if;
  if not exists(select 1 from public.products p where p.id=pid and p.status='published' and public.is_store_public(p.store_id) and p.stock_count>=qty) then raise exception 'cart_item_unavailable'; end if;
 end loop;
 delete from public.cart_items c where c.user_id=uid;
 for item in select value from jsonb_array_elements(items) loop
  insert into public.cart_items(user_id,product_id,quantity) values(uid,(item->>'productId')::uuid,(item->>'quantity')::int);
 end loop;
 return query select c.product_id,c.quantity from public.cart_items c where c.user_id=uid order by c.updated_at,c.product_id;
end $$;
revoke all on function public.set_my_cart(jsonb) from public,anon;
grant execute on function public.set_my_cart(jsonb) to authenticated;

create or replace function public.clear_my_cart_after_order()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
 if new.state='pending_payment' then delete from public.cart_items c where c.user_id=new.customer_id; end if;
 return new;
end $$;
revoke all on function public.clear_my_cart_after_order() from public,anon,authenticated;
create trigger clear_customer_cart_after_order after insert on public.orders
for each row execute function public.clear_my_cart_after_order();

-- Checkout locks and consumes the authenticated user's saved cart atomically.
create or replace function public.checkout_my_cart(target_customer uuid,address jsonb)
returns table(order_id uuid,merchant_reference text,amount_vnd bigint,expires_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare uid uuid:=target_customer; lines jsonb;
begin
 if uid is null then raise exception 'authentication_required'; end if;
 perform set_config('request.jwt.claim.sub',uid::text,true);
 perform c.product_id from public.cart_items c where c.user_id=uid order by c.product_id for update;
 select coalesce(jsonb_agg(jsonb_build_object('productId',c.product_id::text,'quantity',c.quantity) order by c.product_id),'[]'::jsonb)
 into lines from public.cart_items c where c.user_id=uid;
 if jsonb_array_length(lines)=0 then raise exception 'saved_cart_empty'; end if;
 return query select * from public.create_marketplace_order(lines,address);
end $$;
revoke all on function public.checkout_my_cart(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.checkout_my_cart(uuid,jsonb) to service_role;
revoke all on function public.create_marketplace_order(jsonb,jsonb) from authenticated;
grant execute on function public.create_marketplace_order(jsonb,jsonb) to service_role;
