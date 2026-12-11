BEGIN;

WITH test_shelters (
    name,
    address,
    latitude,
    longitude,
    contact_email
) AS (
    VALUES
        ('Test Shelter - Tesistan', 'Test location near Tesistan, Zapopan, Jalisco', 20.744000, -103.440000, 'tesistan@example.org'),
        ('Test Shelter - Valle Imperial', 'Test location near Valle Imperial, Zapopan, Jalisco', 20.754000, -103.466000, 'valle-imperial@example.org'),
        ('Test Shelter - Zapopan West', 'Test location in west Zapopan, Jalisco', 20.735000, -103.475000, 'zapopan-west@example.org'),
        ('Test Shelter - Zapopan North', 'Test location in north Zapopan, Jalisco', 20.780000, -103.420000, 'zapopan-north@example.org'),
        ('Test Shelter - Guadalajara Center', 'Test location in central Guadalajara, Jalisco', 20.673000, -103.347000, 'guadalajara-center@example.org')
)
INSERT INTO shelters (name, address, latitude, longitude, contact_email, is_verified)
SELECT
    test_shelters.name,
    test_shelters.address,
    test_shelters.latitude,
    test_shelters.longitude,
    test_shelters.contact_email,
    TRUE
FROM test_shelters
WHERE NOT EXISTS (
    SELECT 1
    FROM shelters
    WHERE shelters.name = test_shelters.name
);

WITH test_needs (shelter_name, item_name, category, urgency, quantity_needed, quantity_fulfilled) AS (
    VALUES
        ('Test Shelter - Tesistan', 'Canned food boxes', 'food', 'critical', 60, 12),
        ('Test Shelter - Tesistan', 'Family hygiene kits', 'hygiene', 'high', 40, 8),
        ('Test Shelter - Tesistan', 'First aid kits', 'medical', 'medium', 20, 5),
        ('Test Shelter - Valle Imperial', 'Baby formula', 'food', 'high', 35, 10),
        ('Test Shelter - Valle Imperial', 'Winter blankets', 'clothing', 'critical', 50, 14),
        ('Test Shelter - Valle Imperial', 'Hand sanitizer', 'hygiene', 'medium', 45, 16),
        ('Test Shelter - Zapopan West', 'Rice and beans', 'food', 'medium', 75, 20),
        ('Test Shelter - Zapopan West', 'Children clothing', 'clothing', 'high', 30, 7),
        ('Test Shelter - Zapopan West', 'Disposable gloves', 'medical', 'low', 80, 25),
        ('Test Shelter - Zapopan North', 'Bottled water', 'food', 'critical', 100, 30),
        ('Test Shelter - Zapopan North', 'Diapers', 'hygiene', 'high', 55, 18),
        ('Test Shelter - Zapopan North', 'Gauze bandages', 'medical', 'medium', 25, 4),
        ('Test Shelter - Guadalajara Center', 'Canned vegetables', 'food', 'high', 65, 22),
        ('Test Shelter - Guadalajara Center', 'Warm jackets', 'clothing', 'medium', 40, 11),
        ('Test Shelter - Guadalajara Center', 'Soap and shampoo', 'hygiene', 'low', 50, 19)
)
INSERT INTO donation_needs (
    shelter_id,
    item_name,
    category,
    urgency,
    quantity_needed,
    quantity_fulfilled
)
SELECT
    shelters.id,
    test_needs.item_name,
    test_needs.category,
    test_needs.urgency,
    test_needs.quantity_needed,
    test_needs.quantity_fulfilled
FROM test_needs
JOIN shelters ON shelters.name = test_needs.shelter_name
WHERE NOT EXISTS (
    SELECT 1
    FROM donation_needs
    WHERE donation_needs.shelter_id = shelters.id
      AND donation_needs.item_name = test_needs.item_name
);

COMMIT;