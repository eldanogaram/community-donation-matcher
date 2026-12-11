const { query } = require('../database/db');

async function searchNeeds(req, res) {
    const latParam = req.query.lat;
    const lngParam = req.query.lng;
    const lat = Number(latParam);
    const lng = Number(lngParam);
    const radiusParam = req.query.radiusKm;
    const radiusKm = radiusParam === undefined
        ? 10
        : Number(radiusParam);

    if (
        typeof latParam !== 'string' ||
        latParam.trim() === '' ||
        !Number.isFinite(lat) ||
        lat < -90 ||
        lat > 90 ||
        typeof lngParam !== 'string' ||
        lngParam.trim() === '' ||
        !Number.isFinite(lng) ||
        lng < -180 ||
        lng > 180
    ) {
        return res.status(400).json({ error: 'lat and lng must be valid coordinates' });
    }

    if (
        !Number.isFinite(radiusKm) ||
        radiusKm < 0 ||
        (radiusParam !== undefined &&
            (typeof radiusParam !== 'string' || radiusParam.trim() === ''))
    ) {
        return res.status(400).json({ error: 'radiusKm must be a non-negative number' });
    }

    const category = req.query.category || null;
    const urgency = req.query.urgency || null;
    const searchText = typeof req.query.q === 'string' && req.query.q.length > 0
        ? `%${req.query.q}%`
        : null;

    const sql = `
        WITH calculated_needs AS (
            SELECT
                dn.id AS need_id,
                s.id AS shelter_id,
                s.name AS shelter_name,
                s.address,
                s.latitude,
                s.longitude,
                dn.item_name,
                dn.category,
                dn.urgency,
                dn.quantity_needed,
                dn.quantity_fulfilled,
                dn.updated_at,
                6371 * ACOS(LEAST(1.0,
                    SIN(RADIANS($1)) * SIN(RADIANS(s.latitude)) +
                    COS(RADIANS($1)) * COS(RADIANS(s.latitude)) *
                    COS(RADIANS(s.longitude) - RADIANS($2))
                )) AS distance_km
            FROM donation_needs AS dn
            JOIN shelters AS s ON s.id = dn.shelter_id
            WHERE s.is_verified = TRUE
                AND dn.quantity_fulfilled < dn.quantity_needed
                AND ($3::TEXT IS NULL OR dn.category = $3)
                AND ($4::TEXT IS NULL OR dn.urgency = $4)
                AND ($5::TEXT IS NULL OR dn.item_name ILIKE $5)
        )
        SELECT *
        FROM calculated_needs
        WHERE distance_km <= $6
        ORDER BY
            CASE urgency
                WHEN 'critical' THEN 1
                WHEN 'high' THEN 2
                WHEN 'medium' THEN 3
                WHEN 'low' THEN 4
            END,
            distance_km ASC
    `;

    try {
        const { rows, durationMs } = await query(sql, [
            lat,
            lng,
            category,
            urgency,
            searchText,
            radiusKm,
        ]);

        return res.status(200).json({
            executionTimeMs: Number(durationMs.toFixed(2)),
            totalResults: rows.length,
            results: rows,
        });
    } catch {
        return res.status(500).json({ error: 'Unable to search donation needs' });
    }
}

module.exports = { searchNeeds };