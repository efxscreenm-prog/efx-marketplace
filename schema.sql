create table mp_companies(id uuid primary key default gen_random_uuid(), owner uuid not null unique default auth.uid(), name text not null, kind text not null check(kind in('commerce','service')), activity text, logo_url text, created_at timestamptz default now());
create table mp_articles(id uuid primary key default gen_random_uuid(), company_id uuid not null references mp_companies on delete cascade, code text, name text not null, type text not null, price numeric default 0, stock numeric not null default 0 check(stock>=0), min_stock numeric default 0, supplier text, unique(company_id,code));
create table mp_moves(id uuid primary key default gen_random_uuid(), company_id uuid not null references mp_companies on delete cascade, article_id uuid not null references mp_articles on delete cascade, kind text check(kind in('entrée','sortie')), qty numeric not null check(qty>0), created_at timestamptz default now());
create table mp_records(id uuid primary key default gen_random_uuid(), company_id uuid not null references mp_companies on delete cascade, module text not null, data jsonb not null, created_at timestamptz default now());
create table mp_media(id uuid primary key default gen_random_uuid(), company_id uuid not null references mp_companies on delete cascade, title text, url text not null, created_at timestamptz default now());
create table mp_partnerships(id uuid primary key default gen_random_uuid(), from_company uuid not null references mp_companies on delete cascade, to_company uuid not null references mp_companies on delete cascade, type text, details text, status text not null default 'en attente', created_at timestamptz default now());
create table mp_messages(id uuid primary key default gen_random_uuid(), from_company uuid not null references mp_companies on delete cascade, to_company uuid not null references mp_companies on delete cascade, body text not null, created_at timestamptz default now());
create table mp_plans(id text primary key, months int not null, price numeric not null default 0);
insert into mp_plans values('mensuelle',1,0),('trimestrielle',3,0),('semestrielle',6,0),('annuelle',12,0);
create table mp_settings(id int primary key default 1 check(id=1), payment text);
insert into mp_settings values(1,'À définir');
create table mp_payments(id uuid primary key default gen_random_uuid(), company_id uuid not null references mp_companies on delete cascade, plan text references mp_plans, reference text not null, status text not null default 'en attente', expires_at timestamptz, created_at timestamptz default now());

create function mp_is_admin() returns boolean language sql stable security definer set search_path=public as
$$ select exists(select 1 from auth.users where id=auth.uid() and lower(email)='efxscreenm@gmail.com' and email_confirmed_at is not null) $$;
create function mp_owns(c uuid) returns boolean language sql stable security definer set search_path=public as
$$ select mp_is_admin() or exists(select 1 from mp_companies where id=c and owner=auth.uid()) $$;
create function mp_sub(c uuid) returns boolean language sql stable security definer set search_path=public as
$$ select mp_is_admin() or exists(select 1 from mp_payments where company_id=c and status='validé' and expires_at>now()) $$;

create function mp_article_code() returns trigger language plpgsql as $$
declare p text := upper(rpad(left(regexp_replace(new.type,'[^A-Za-z]','','g'),3),3,'X'));
begin
 select p||'-'||lpad((coalesce(max(split_part(code,'-',2)::int),0)+1)::text,4,'0') into new.code from mp_articles where company_id=new.company_id and code like p||'-%';
 return new;
end $$;
create trigger mp_t_code before insert on mp_articles for each row execute function mp_article_code();
create function mp_apply_move() returns trigger language plpgsql as $$
begin
 update mp_articles set stock=stock+case when new.kind='entrée' then new.qty else -new.qty end where id=new.article_id and company_id=new.company_id;
 if not found then raise exception 'Article introuvable'; end if;
 return new;
end $$;
create trigger mp_t_move after insert on mp_moves for each row execute function mp_apply_move();

do $$ declare t text; begin
 foreach t in array array['companies','articles','moves','records','media','partnerships','messages','plans','settings','payments'] loop
  execute format('alter table mp_%s enable row level security',t);
 end loop;
 foreach t in array array['articles','moves','records'] loop
  execute format('create policy p on mp_%s for all to authenticated using(mp_owns(company_id)) with check(mp_owns(company_id))',t);
 end loop;
 foreach t in array array['companies','media','plans','settings'] loop
  execute format('create policy r on mp_%s for select to authenticated using(true)',t);
 end loop;
 foreach t in array array['plans','settings'] loop
  execute format('create policy w on mp_%s for all to authenticated using(mp_is_admin()) with check(mp_is_admin())',t);
 end loop;
end $$;
create policy w on mp_companies for all to authenticated using(owner=auth.uid() or mp_is_admin()) with check(owner=auth.uid() or mp_is_admin());
create policy w on mp_media for all to authenticated using(mp_owns(company_id)) with check(mp_owns(company_id));
create policy r on mp_payments for select to authenticated using(mp_owns(company_id));
create policy i on mp_payments for insert to authenticated with check(mp_owns(company_id) and status='en attente' and expires_at is null);
create policy u on mp_payments for update to authenticated using(mp_is_admin());
create policy r on mp_partnerships for select to authenticated using(mp_owns(from_company) or mp_owns(to_company));
create policy i on mp_partnerships for insert to authenticated with check(mp_owns(from_company) and status='en attente' and (type in('Rendez-vous','Proposition de service') or mp_sub(from_company)));
create policy u on mp_partnerships for update to authenticated using(mp_owns(to_company));
revoke update on mp_partnerships from authenticated; grant update(status) on mp_partnerships to authenticated;
create policy r on mp_messages for select to authenticated using(mp_owns(from_company) or mp_owns(to_company));
create policy i on mp_messages for insert to authenticated with check(mp_owns(from_company));

insert into storage.buckets(id,name,public) values('mp-files','mp-files',true);
create policy mp_upload on storage.objects for insert to authenticated with check(bucket_id='mp-files' and (mp_is_admin() or exists(select 1 from public.mp_companies c where c.owner=auth.uid() and c.id::text=(storage.foldername(objects.name))[1])));
