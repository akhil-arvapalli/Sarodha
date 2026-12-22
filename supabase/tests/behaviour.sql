-- Behaviour tests for schema.sql. Run against a scratch database only
-- (needs roles anon / authenticated / service_role and auth.users).
\set ON_ERROR_STOP off
create temp table results(name text, ok boolean);
grant all on results to public;
create or replace function pg_temp.chk(n text, ok boolean) returns void language sql as
$$ insert into results values (n, coalesce(ok,false)) $$;

do $t$
declare
  pid uuid; pid2 uuid; s0 int; s1 int; r jsonb; oid uuid; oid2 uuid; msg text; rz text; res text;
  admin_id uuid := gen_random_uuid(); cust_id uuid := gen_random_uuid();
begin
  insert into admin_emails values ('boss@example.com');
  insert into auth.users(id,email) values (admin_id,'Boss@Example.com'),(cust_id,'9876543210@phone.sarodha.in');
  select id, stock into pid, s0 from products where name='Red Rose Elegance';
  select id into pid2 from products where name='Pastel Dream Mix';

  -- 1/2 anon cannot write orders or run server functions
  set local role anon;
  begin insert into orders(order_number,customer_name,phone,address,city,pincode,items,subtotal,total,status,payment_status)
        values('X','x','9','a','c','560001','[]',1,1,'paid','paid'); perform pg_temp.chk('anon direct order insert blocked', false);
  exception when others then perform pg_temp.chk('anon direct order insert blocked', true); end;
  begin perform place_order('Asha','9876543210',null,'12 Main Road','Bengaluru','560001',null,'[]'); perform pg_temp.chk('anon cannot call place_order', false);
  exception when insufficient_privilege then perform pg_temp.chk('anon cannot call place_order', true); when others then perform pg_temp.chk('anon cannot call place_order', false); end;
  begin perform mark_order_paid(gen_random_uuid(),'a','b'); perform pg_temp.chk('anon cannot call mark_order_paid', false);
  exception when insufficient_privilege then perform pg_temp.chk('anon cannot call mark_order_paid', true); when others then perform pg_temp.chk('anon cannot call mark_order_paid', false); end;
  begin perform phone_account_exists('9876543210'); perform pg_temp.chk('anon cannot enumerate accounts', false);
  exception when insufficient_privilege then perform pg_temp.chk('anon cannot enumerate accounts', true); end;
  perform pg_temp.chk('anon cannot read orders', (select count(*) from orders)=0);
  perform pg_temp.chk('anon sees catalogue', (select count(*) from products)>=8);
  reset role;

  -- 3 happy path as service_role
  set local role service_role;
  r := place_order('Asha Rao','+91 98765 43210','a@b.co','12 Main Road','Bengaluru','560001','note',
        jsonb_build_array(jsonb_build_object('product_id',pid,'qty',1), jsonb_build_object('product_id',pid,'qty',1)));
  oid := (r->>'order_id')::uuid;
  select stock into s1 from products where id=pid;
  perform pg_temp.chk('duplicate lines merged + stock deducted by 2', s1 = s0-2);
  perform pg_temp.chk('server-computed total (2 x price, free delivery >= 999)',
    (r->>'subtotal')::int = 2*(select price from products where id=pid) and (r->>'delivery_fee')::int = 0);
  perform pg_temp.chk('phone stored as 10 digits', (select phone from orders where id=oid)='9876543210');

  -- 4 oversell rolls back
  begin perform place_order('Asha Rao','9876543210',null,'12 Main Road','Bengaluru','560001',null, jsonb_build_array(jsonb_build_object('product_id',pid,'qty',10)));
        perform pg_temp.chk('oversell rejected', false);
  exception when others then get stacked diagnostics msg = message_text; perform pg_temp.chk('oversell rejected', msg like 'OUT_OF_STOCK%'); end;
  perform pg_temp.chk('stock unchanged after rejected order', (select stock from products where id=pid)=s1);

  -- 6 validation
  begin perform place_order('A','9876543210',null,'12 Main Road','Bengaluru','560001',null, jsonb_build_array(jsonb_build_object('product_id',pid,'qty',1))); perform pg_temp.chk('bad name rejected', false);
  exception when others then perform pg_temp.chk('bad name rejected', true); end;
  begin perform place_order('Asha Rao','12345',null,'12 Main Road','Bengaluru','560001',null, jsonb_build_array(jsonb_build_object('product_id',pid,'qty',1))); perform pg_temp.chk('bad phone rejected', false);
  exception when others then perform pg_temp.chk('bad phone rejected', true); end;
  begin perform place_order('Asha Rao','9876543210',null,'12 Main Road','Bengaluru','5001',null, jsonb_build_array(jsonb_build_object('product_id',pid,'qty',1))); perform pg_temp.chk('bad pincode rejected', false);
  exception when others then perform pg_temp.chk('bad pincode rejected', true); end;
  begin perform place_order('Asha Rao','9876543210',null,'12 Main Road','Bengaluru','560001',null, jsonb_build_array(jsonb_build_object('product_id',pid,'qty',-5))); perform pg_temp.chk('negative qty rejected', false);
  exception when others then perform pg_temp.chk('negative qty rejected', true); end;
  begin perform place_order('Asha Rao','9876543210',null,'12 Main Road','Bengaluru','560001',null, jsonb_build_array(jsonb_build_object('product_id',gen_random_uuid(),'qty',1))); perform pg_temp.chk('unknown product rejected', false);
  exception when others then perform pg_temp.chk('unknown product rejected', true); end;

  -- 7 payment binding
  perform pg_temp.chk('attach razorpay order', attach_razorpay_order(oid,'order_AAA'));
  begin perform mark_order_paid(oid,'order_OTHER','pay_1'); perform pg_temp.chk('mismatched razorpay order rejected', false);
  exception when others then get stacked diagnostics msg = message_text; perform pg_temp.chk('mismatched razorpay order rejected', msg='RAZORPAY_ORDER_MISMATCH'); end;
  res := mark_order_paid(oid,'order_AAA','pay_1');
  perform pg_temp.chk('mark paid', res='paid' and (select payment_status||status from orders where id=oid)='paidprocessing');
  perform pg_temp.chk('mark paid is idempotent', mark_order_paid(oid,'order_AAA','pay_1')='already_paid');
  perform pg_temp.chk('cannot cancel a paid order', cancel_unpaid_order(oid)=false);
  perform pg_temp.chk('paid order keeps stock deducted', (select stock from products where id=pid)=s1);

  -- 8 cancel restores stock exactly once
  select stock into s0 from products where id=pid2;
  r := place_order('Ravi K','9000000001',null,'Koramangala 5th Block','Bengaluru','560034',null, jsonb_build_array(jsonb_build_object('product_id',pid2,'qty',3)));
  oid2 := (r->>'order_id')::uuid;
  perform pg_temp.chk('stock reserved', (select stock from products where id=pid2)=s0-3);
  perform pg_temp.chk('cancel unpaid ok', cancel_unpaid_order(oid2));
  perform pg_temp.chk('stock restored on cancel', (select stock from products where id=pid2)=s0);
  perform pg_temp.chk('second cancel is a no-op', cancel_unpaid_order(oid2)=false and (select stock from products where id=pid2)=s0);

  -- 9 expiry
  r := place_order('Ravi K','9000000002',null,'Koramangala 5th Block','Bengaluru','560034',null, jsonb_build_array(jsonb_build_object('product_id',pid2,'qty',2)));
  oid2 := (r->>'order_id')::uuid;
  update orders set expires_at = now() - interval '1 minute' where id=oid2;
  select expire_stale_orders() into s1;
  perform pg_temp.chk('expire_stale_orders cancels', s1>=1 and (select status from orders where id=oid2)='cancelled');
  perform pg_temp.chk('expiry restored stock', (select stock from products where id=pid2)=s0);

  -- 10 paid after expiry (stock available -> re-reserved)
  perform attach_razorpay_order(oid2,'order_LATE');  -- no-op: already cancelled
  update orders set razorpay_order_id='order_LATE' where id=oid2;
  res := mark_order_paid(oid2,'order_LATE','pay_late');
  perform pg_temp.chk('late payment re-reserves stock', res='paid' and (select stock from products where id=pid2)=s0-2);
  -- paid after expiry with stock gone -> flagged
  r := place_order('Ravi K','9000000003',null,'Koramangala 5th Block','Bengaluru','560034',null, jsonb_build_array(jsonb_build_object('product_id',pid2,'qty',3)));
  oid2 := (r->>'order_id')::uuid;
  update orders set razorpay_order_id='order_LATE2', expires_at=now()-interval '1 minute' where id=oid2;
  perform expire_stale_orders();
  update products set stock = 0 where id=pid2;
  res := mark_order_paid(oid2,'order_LATE2','pay_late2');
  perform pg_temp.chk('late payment w/o stock flagged for admin', res='paid_needs_attention' and (select admin_note from orders where id=oid2) like 'PAID AFTER EXPIRY%');
  update products set stock = 20 where id=pid2;

  -- 13 pending cap per phone
  perform place_order('Spam Bot','9111111111',null,'Some street address','Bengaluru','560001',null, jsonb_build_array(jsonb_build_object('product_id',pid2,'qty',1)));
  perform place_order('Spam Bot','9111111111',null,'Some street address','Bengaluru','560001',null, jsonb_build_array(jsonb_build_object('product_id',pid2,'qty',1)));
  perform place_order('Spam Bot','9111111111',null,'Some street address','Bengaluru','560001',null, jsonb_build_array(jsonb_build_object('product_id',pid2,'qty',1)));
  begin perform place_order('Spam Bot','9111111111',null,'Some street address','Bengaluru','560001',null, jsonb_build_array(jsonb_build_object('product_id',pid2,'qty',1))); perform pg_temp.chk('pending-order cap per phone', false);
  exception when others then get stacked diagnostics msg = message_text; perform pg_temp.chk('pending-order cap per phone', msg='TOO_MANY_PENDING'); end;

  -- 14 account lookup
  perform pg_temp.chk('phone_account_exists true', phone_account_exists('9876543210'));
  perform pg_temp.chk('phone_account_exists false', not phone_account_exists('9000099999'));
  reset role;

  -- 11/12 admin vs customer
  perform set_config('request.jwt.sub', cust_id::text, true);
  set local role authenticated;
  perform pg_temp.chk('customer is not admin', not is_admin());
  perform pg_temp.chk('customer cannot read orders', (select count(*) from orders)=0);
  update products set price = 1 where id=pid;
  perform pg_temp.chk('customer cannot edit products', (select price from products where id=pid)<>1);
  reset role;

  perform set_config('request.jwt.sub', admin_id::text, true);
  set local role authenticated;
  perform pg_temp.chk('admin email (case-insensitive) is admin', is_admin());
  perform pg_temp.chk('admin can read orders', (select count(*) from orders)>0);
  update products set is_active=false where id=pid2;
  perform pg_temp.chk('admin can edit products', (select is_active from products where id=pid2)=false);
  reset role; perform set_config('request.jwt.sub','',true); set local role anon;
  perform pg_temp.chk('hidden product not public', (select count(*) from products where id=pid2)=0);
  reset role;

  -- enquiries
  set local role anon;
  begin insert into decoration_queries(name,phone,event_type) values('Meera','9876501234','Wedding'); perform pg_temp.chk('enquiry insert ok', true);
  exception when others then perform pg_temp.chk('enquiry insert ok', false); end;
  begin insert into decoration_queries(name,phone,event_type,status) values('Meera','9876501234','Wedding','closed'); perform pg_temp.chk('enquiry cannot set status', false);
  exception when others then perform pg_temp.chk('enquiry cannot set status', true); end;
  begin insert into decoration_queries(name,phone,event_type) values('Meera','abc','Wedding'); perform pg_temp.chk('enquiry bad phone rejected', false);
  exception when others then perform pg_temp.chk('enquiry bad phone rejected', true); end;
  reset role;

  -- admin cancels a pending order from the dashboard -> stock returns via trigger
  perform set_config('request.jwt.sub', admin_id::text, true);
  select stock into s0 from products where id=pid;
  reset role; set local role service_role;
  r := place_order('Kiran','9222222222',null,'Some street address','Bengaluru','560001',null, jsonb_build_array(jsonb_build_object('product_id',pid,'qty',1)));
  oid := (r->>'order_id')::uuid;
  reset role; set local role authenticated;
  update orders set status='cancelled' where id=oid;
  reset role;
  perform pg_temp.chk('admin cancel returns stock via trigger', (select stock from products where id=pid)=s0);
end $t$;

select case when ok then 'PASS' else 'FAIL' end as r, name from results order by ok, name;
select count(*) filter (where ok) as passed, count(*) filter (where not ok) as failed from results;
