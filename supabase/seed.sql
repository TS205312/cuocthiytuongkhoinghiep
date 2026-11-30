-- Small public-place seed only. No real seller, inventory, rating, order, payment,
-- campaign metric, attendee, or personal location is fabricated here.
-- Coordinates checked against OpenStreetMap-based listings and the Vietnam Tourism Database.
insert into public.locations(slug,name,address,latitude,longitude,region,visibility) values
 ('imperial-city-hue','Đại Nội Huế','Phú Hậu, thành phố Huế',16.46972,107.57778,'vi','published'),
 ('thien-mu-pagoda-hue','Chùa Thiên Mụ','Đồi Hà Khê, phường Kim Long, Huế',16.453719,107.544581,'vi','published'),
 ('dong-ba-market-hue','Chợ Đông Ba','Trần Hưng Đạo, thành phố Huế',16.472622,107.588501,'vi','published')
on conflict(slug) do update set name=excluded.name,address=excluded.address,latitude=excluded.latitude,longitude=excluded.longitude;

insert into public.heritage_sites(slug,name,category_id,location_id,summary,story,admission_note,qr_slug,publish_state)
select 'imperial-city-hue','Đại Nội Huế',c.id,l.id,'Quần thể cung điện của triều Nguyễn tại cố đô Huế.','Nội dung biên tập cơ bản; cần biên tập viên kiểm duyệt lịch sử và nội dung đa ngôn ngữ trước khi phát hành.','Kiểm tra giá vé chính thức trước khi ghé.','imperial-city-hue','draft'
from public.categories c,public.locations l where c.slug='heritage' and l.slug='imperial-city-hue'
on conflict(slug) do nothing;
insert into public.heritage_sites(slug,name,category_id,location_id,summary,story,admission_note,qr_slug,publish_state)
select 'thien-mu-pagoda-hue','Chùa Thiên Mụ',c.id,l.id,'Ngôi chùa cổ bên dòng sông Hương.','Nội dung biên tập cơ bản; cần biên tập viên kiểm duyệt lịch sử và nội dung đa ngôn ngữ trước khi phát hành.','Xác nhận thông tin trực tiếp với cơ sở.','thien-mu-pagoda-hue','draft'
from public.categories c,public.locations l where c.slug='heritage' and l.slug='thien-mu-pagoda-hue'
on conflict(slug) do nothing;

-- Coordinate source references:
-- Imperial City: https://en.wikipedia.org/wiki/Imperial_City_of_Hu%E1%BA%BF
-- Thiên Mụ: https://www.openstreetmap.org/way/205794912
-- Đông Ba Market description/address: https://csdl.vietnamtourism.gov.vn/dest/?item=28
-- Đông Ba coordinates: https://en.wikipedia.org/wiki/%C4%90%C3%B4ng_Ba_Market
