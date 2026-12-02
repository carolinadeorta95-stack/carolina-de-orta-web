-- Separa los textos de la página principal de los de cada página independiente.
-- Copia el valor actual a la clave nueva solo si esa clave todavía no existe,
-- así el sitio no cambia visualmente al aplicar la migración.

insert into public.site_settings (id, key, value)
select gen_random_uuid(), mapping.target_key, source.value
from (values
  ('propertiesKicker', 'propertiesPageKicker'),
  ('propertiesTitle', 'propertiesPageTitle'),
  ('projectsKicker', 'projectsPageKicker'),
  ('projectsTitle', 'projectsPageTitle'),
  ('projectsDescription', 'projectsPageDescription'),
  ('projectsCta', 'projectsPageCta'),
  ('journalKicker', 'journalPageKicker'),
  ('journalTitle', 'journalPageTitle'),
  ('contactEmail', 'contactPageEmail'),
  ('contactInstagram', 'contactPageInstagram'),
  ('contactLinkedin', 'contactPageLinkedin')
) as mapping(source_key, target_key)
join public.site_settings source on source.key = mapping.source_key
where not exists (select 1 from public.site_settings target where target.key = mapping.target_key);

insert into public.site_settings (id, key, value)
select gen_random_uuid(), 'homeAboutImageUrl', source.value
from public.site_settings source
where source.key = 'aboutImageUrl'
  and nullif(source.value, '') is not null
  and not exists (select 1 from public.site_settings target where target.key = 'homeAboutImageUrl');

insert into public.site_settings (id, key, value)
select gen_random_uuid(), 'homeProjectImageUrl', first_image.url
from public.site_settings source
cross join lateral (select nullif(source.value, '')::jsonb ->> 0 as url) first_image
where source.key = 'projectImagesJson'
  and first_image.url is not null
  and not exists (select 1 from public.site_settings target where target.key = 'homeProjectImageUrl');
