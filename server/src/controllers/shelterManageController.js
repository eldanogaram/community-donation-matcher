const { query } = require('../database/db');

const categories = new Set(['food', 'clothing', 'hygiene', 'medical']);
const urgencies = new Set(['low', 'medium', 'high', 'critical']);

function parsePositiveId(value) {
    if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) {
        return null;
    }

    const id = Number(value);
    return Number.isSafeInteger(id) ? id : null;
}

function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}

function isPositiveInteger(value) {
    return Number.isSafeInteger(value) && value > 0;
}

function isNonNegativeInteger(value) {
    return Number.isSafeInteger(value) && value >= 0;
}

async function shelterExists(shelterId) {
    const { rows } = await query(
        'SELECT id FROM shelters WHERE id = $1',
        [shelterId]
    );
    return rows.length > 0;
}

async function getShelterNeeds(req, res) {
    const shelterId = parsePositiveId(req.params.shelterId);
    if (shelterId === null) {
        return res.status(400).json({ error: 'shelterId must be a positive integer' });
    }

    try {
        const { rows: shelterRows } = await query(
            'SELECT * FROM shelters WHERE id = $1',
            [shelterId]
        );

        if (shelterRows.length === 0) {
            return res.status(404).json({ error: 'Shelter not found' });
        }

        const { rows: needs } = await query(
            'SELECT * FROM donation_needs WHERE shelter_id = $1 ORDER BY updated_at DESC',
            [shelterId]
        );

        return res.status(200).json({ shelter: shelterRows[0], needs });
    } catch {
        return res.status(500).json({ error: 'Unable to retrieve shelter needs' });
    }
}

async function createNeed(req, res) {
    const shelterId = parsePositiveId(req.params.shelterId);
    if (shelterId === null) {
        return res.status(400).json({ error: 'shelterId must be a positive integer' });
    }

    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? req.body
        : {};
    const {
        item_name: itemName,
        category,
        urgency,
        quantity_needed: quantityNeeded,
    } = body;
    const quantityFulfilled = body.quantity_fulfilled === undefined
        ? 0
        : body.quantity_fulfilled;

    if (
        !isNonEmptyString(itemName) ||
        !categories.has(category) ||
        !urgencies.has(urgency) ||
        !isPositiveInteger(quantityNeeded) ||
        !isNonNegativeInteger(quantityFulfilled)
    ) {
        return res.status(400).json({ error: 'Invalid donation need fields' });
    }

    try {
        if (!(await shelterExists(shelterId))) {
            return res.status(404).json({ error: 'Shelter not found' });
        }

        const { rows } = await query(
            `INSERT INTO donation_needs (
                shelter_id,
                item_name,
                category,
                urgency,
                quantity_needed,
                quantity_fulfilled
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [
                shelterId,
                itemName.trim(),
                category,
                urgency,
                quantityNeeded,
                quantityFulfilled,
            ]
        );

        return res.status(201).json(rows[0]);
    } catch {
        return res.status(500).json({ error: 'Unable to create donation need' });
    }
}

async function updateNeed(req, res) {
    const needId = parsePositiveId(req.params.needId);
    if (needId === null) {
        return res.status(400).json({ error: 'needId must be a positive integer' });
    }

    const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? req.body
        : {};
    const updates = [];

    if (Object.prototype.hasOwnProperty.call(body, 'item_name')) {
        if (!isNonEmptyString(body.item_name)) {
            return res.status(400).json({ error: 'item_name must be a non-empty string' });
        }
        updates.push(['item_name', body.item_name.trim()]);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'category')) {
        if (!categories.has(body.category)) {
            return res.status(400).json({ error: 'Invalid category' });
        }
        updates.push(['category', body.category]);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'urgency')) {
        if (!urgencies.has(body.urgency)) {
            return res.status(400).json({ error: 'Invalid urgency' });
        }
        updates.push(['urgency', body.urgency]);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'quantity_needed')) {
        if (!isPositiveInteger(body.quantity_needed)) {
            return res.status(400).json({ error: 'quantity_needed must be a positive integer' });
        }
        updates.push(['quantity_needed', body.quantity_needed]);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'quantity_fulfilled')) {
        if (!isNonNegativeInteger(body.quantity_fulfilled)) {
            return res.status(400).json({ error: 'quantity_fulfilled must be a non-negative integer' });
        }
        updates.push(['quantity_fulfilled', body.quantity_fulfilled]);
    }

    if (updates.length === 0) {
        return res.status(400).json({ error: 'At least one valid field must be provided' });
    }

    const values = [needId];
    const assignments = updates.map(([column, value]) => {
        values.push(value);
        return `${column} = $${values.length}`;
    });

    try {
        const { rows } = await query(
            `UPDATE donation_needs
            SET ${assignments.join(', ')}, updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *`,
            values
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Donation need not found' });
        }

        return res.status(200).json(rows[0]);
    } catch {
        return res.status(500).json({ error: 'Unable to update donation need' });
    }
}

module.exports = { getShelterNeeds, createNeed, updateNeed };