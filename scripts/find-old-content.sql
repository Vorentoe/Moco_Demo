-- Finds old portal content stored in the CMS database.
-- READ-ONLY: every statement is a SELECT. Nothing is created, changed or deleted.
-- If a query says a cms_ table does not exist, the site has never used this
-- database for content, so there is no stored content to override the built-in text.
-- "shows_to_public" follows the site's own rules: status is published, the
-- expiry date has not passed and, for events, the event has not ended.

-- 1. Which content tables exist (expect 9)
SELECT table_name
FROM information_schema.tables
WHERE table_schema = current_schema()
  AND table_name IN ('cms_alerts', 'cms_news', 'cms_events', 'cms_services', 'cms_departments',
                     'cms_documents', 'cms_hub_media', 'cms_page_layouts', 'cms_revisions')
ORDER BY table_name;

-- 2. Was the "Load starter county records" button (since removed) ever used?
SELECT id, created_at, editor_name, title, action
FROM cms_revisions
WHERE content_type = 'seed' OR doc_id = 'starter-pack'
ORDER BY created_at;

-- 3. Placeholder news and events that were removed from the built-in content
SELECT 'cms_news' AS table_name, id, title, status, updated_at, updated_by_name,
       status = 'published'
         AND NOT (coalesce(btrim(expires_at), '') ~ '^\d{4}-\d{2}-\d{2}$'
                  AND btrim(expires_at) COLLATE "C" < to_char(now() AT TIME ZONE 'America/New_York', 'YYYY-MM-DD'))
         AS shows_to_public
FROM cms_news
WHERE id IN ('news-electric-fleet', 'news-library-accessibility', 'news-greenway-trails',
             'news-hhs-medicaid-prep', 'news-property-tax-credit', 'news-budget-forums')
UNION ALL
SELECT 'cms_events', id, title, status, updated_at, updated_by_name,
       status = 'published'
         AND NOT (coalesce(btrim(expires_at), '') ~ '^\d{4}-\d{2}-\d{2}$'
                  AND btrim(expires_at) COLLATE "C" < to_char(now() AT TIME ZONE 'America/New_York', 'YYYY-MM-DD'))
         AND (regexp_replace(iso_end, '[-:]', '', 'g') !~ '^\d{8}T\d{4,6}'
              OR rpad(left(regexp_replace(iso_end, '[-:]', '', 'g'), 15), 15, '0') COLLATE "C"
                 > to_char(now() AT TIME ZONE 'America/New_York', 'YYYYMMDD"T"HH24MISS'))
FROM cms_events
WHERE id IN ('evt-budget-forum', 'evt-library-tech', 'evt-energy-clinic', 'evt-adaptive-swim',
             'evt-medicaid-help', 'evt-esol-circle', 'evt-transit-hearing', 'evt-winter-walk')
ORDER BY table_name, id;

-- 4. Old wording anywhere in stored content, including page-builder blocks.
--    A match means "read this row", not always "this row is wrong".
WITH content AS (
  SELECT 'cms_alerts' AS table_name, id, to_jsonb(t) AS r FROM cms_alerts t
  UNION ALL SELECT 'cms_news', id, to_jsonb(t) FROM cms_news t
  UNION ALL SELECT 'cms_events', id, to_jsonb(t) FROM cms_events t
  UNION ALL SELECT 'cms_services', id, to_jsonb(t) FROM cms_services t
  UNION ALL SELECT 'cms_departments', id, to_jsonb(t) FROM cms_departments t
  UNION ALL SELECT 'cms_documents', id, to_jsonb(t) FROM cms_documents t
  UNION ALL SELECT 'cms_hub_media', id, to_jsonb(t) FROM cms_hub_media t
  UNION ALL SELECT 'cms_page_layouts', id, to_jsonb(t) FROM cms_page_layouts t
), patterns (problem, pattern) AS (
  VALUES
    ('$1 bus fare (Ride On and Flash are free)', '\$1(?:\.00)?(?![0-9.,]*[0-9])'),
    ('Old fare wording', 'standard fare|youth cruiser|seniors ride free|reduced[- ]fare'),
    ('Old library phone', '240[^0-9]{0,3}777[^0-9]{0,3}0001'),
    ('Old library hours', 'Fri\s*[–—-]\s*Sun hours vary|9 AM\s*[–—-]\s*9 PM|Sun 1 PM\s*[–—-]\s*5 PM'),
    ('80 hours for SNAP or Medicaid', '80 (?:monthly )?hours|80 hours (?:a|per) month'),
    ('Old ZIP code pickup lookup', 'check your ZIP code'),
    -- Leaves out the county systems that stay, such as www3 and apps
    ('Link to the old county site', '//(?:(?:www|assets|mcg)\.)?montgomerycountymd\.gov')
)
SELECT c.table_name, c.id,
       coalesce(c.r ->> 'title', c.r ->> 'name', c.r ->> 'page_title', c.r ->> 'hub_label') AS title,
       c.r ->> 'status' AS status, p.problem, f.key AS column_name,
       substring(f.value FROM '(?i).{0,50}(?:' || p.pattern || ').{0,50}') AS matching_text,
       c.r ->> 'updated_at' AS updated_at
FROM content c
CROSS JOIN LATERAL jsonb_each_text(c.r) AS f
JOIN patterns p ON f.value ~* p.pattern
ORDER BY c.table_name, c.id, p.problem, f.key;

-- 5. Every published row. Each replaces the built-in item with the same id, or is
--    added as an extra item, so later corrections in the code will not reach it.
--    The old starter button wrote: alert-winter-schedule, property-tax, parking-ticket,
--    dhhs, dot, and the first two news items and events of that version.
SELECT table_name, id, title, updated_at, updated_by_name
FROM (
  SELECT 'cms_alerts' AS table_name, id, title, updated_at, updated_by_name, status FROM cms_alerts
  UNION ALL SELECT 'cms_news', id, title, updated_at, updated_by_name, status FROM cms_news
  UNION ALL SELECT 'cms_events', id, title, updated_at, updated_by_name, status FROM cms_events
  UNION ALL SELECT 'cms_services', id, title, updated_at, updated_by_name, status FROM cms_services
  UNION ALL SELECT 'cms_departments', id, name, updated_at, updated_by_name, status FROM cms_departments
  UNION ALL SELECT 'cms_documents', id, title, updated_at, updated_by_name, status FROM cms_documents
  UNION ALL SELECT 'cms_hub_media', id, hub_label, updated_at, updated_by_name, status FROM cms_hub_media
  UNION ALL SELECT 'cms_page_layouts', id, page_title, updated_at, updated_by_name, status FROM cms_page_layouts
) AS stored
WHERE status = 'published'
ORDER BY table_name, id;
