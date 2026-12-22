# Zippto | 12 answers and executable SQLite queries

|Q|Result|SQL|
|---|---|---|
| 1 |  delivered /     316981 | `SELECT count(*) AS delivered FROM clean` |
| 2 |      city     net_GMV / Bengaluru 32123771.74 /    Mumbai 29164027.49 /  Gurugram 17017372.66 / Hyderabad 16815852.52 | `SELECT city,round(sum(gmv-refund),2) AS net_GMV FROM post GROUP BY city ORDER BY net_GMV DESC` |
| 3 |  night_pct /  16.890391 | `SELECT 100*avg(band='Night') AS night_pct FROM post` |
| 4 |  band        AOV /   Day 575.300771 / Night 475.075972 | `SELECT band,avg(gmv) AS AOV FROM post GROUP BY band` |
| 5 |  band  ontime_pct /   Day   66.584016 / Night   80.312170 | `SELECT band,100*avg(ontime) AS ontime_pct FROM post GROUP BY band` |
| 6 |  band  CM_per_order /   Day     97.174278 / Night    -21.521775 | `SELECT band,(sum(variable)-CASE WHEN band='Night' THEN (SELECT sum(cost) FROM fixed) ELSE 0 END)/count(*) AS CM_per_order FROM post GROUP BY band` |
| 7 |      city  CM_per_night_order / Hyderabad          -52.143089 | `SELECT p.city,(sum(variable)-f.total)/count(*) AS CM_per_night_order FROM post p JOIN (SELECT city,sum(cost) AS total FROM fixed GROUP BY city) f USING(city) WHERE band='Night' GROUP BY p.city,f.total ORDER BY CM_per_night_order LIMIT 1` |
| 8 |  repeat_pct /   85.715879 | `SELECT 100*avg(k>=2) AS repeat_pct FROM (SELECT customer_id,count(*) k FROM post WHERE band='Night' GROUP BY customer_id)` |
| 9 |  band  refund_pct /   Day    1.810398 / Night    2.718752 | `SELECT band,100*sum(refund)/sum(gmv) AS refund_pct FROM post GROUP BY band` |
| 10 |  duplicates /        3702 | `SELECT count(*)-count(DISTINCT order_id) AS duplicates FROM raw` |
| 11 |  utc_rows /    102224 | `SELECT count(*) AS utc_rows FROM raw WHERE created_at LIKE '%Z'` |
| 12 |     free  control  lift_pct / 0.746706 0.650129 14.854998 | `WITH rates AS (SELECT experiment_group,1.0*count(p.order_id)/count(DISTINCT u.customer_id) AS rate FROM users u LEFT JOIN post p ON u.customer_id=p.customer_id AND p.band='Night' GROUP BY experiment_group), pair AS (SELECT max(CASE WHEN experiment_group='free_delivery' THEN rate END) AS free,max(CASE WHEN experiment_group='control' THEN rate END) AS control FROM rates) SELECT *,100*(free/control-1) AS lift_pct FROM pair` |
