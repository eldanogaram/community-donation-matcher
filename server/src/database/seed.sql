WITH inserted_shelters AS (
    INSERT INTO shelters (
        name,
        address,
        latitude,
        longitude,
        contact_phone,
        contact_email,
        is_verified
    )
    VALUES
        ('Refugio Puerta del Sol', 'Calle Mayor 12, Centro, Madrid', 40.416900, -3.703500, '600000001', 'centro@example.org', TRUE),
        ('Hogar Lavapies', 'Calle de Embajadores 48, Lavapies, Madrid', 40.408400, -3.701600, '600000002', 'lavapies@example.org', TRUE),
        ('Albergue Retiro', 'Avenida de Menendez Pelayo 22, Retiro, Madrid', 40.413800, -3.677300, '600000003', 'retiro@example.org', TRUE),
        ('Casa de Apoyo Chamartin', 'Calle de Bravo Murillo 180, Tetuan, Madrid', 40.459200, -3.699800, '600000004', 'chamartin@example.org', TRUE),
        ('Refugio La Latina', 'Calle de Toledo 65, La Latina, Madrid', 40.411100, -3.708800, '600000005', 'latina@example.org', TRUE),
        ('Centro Solidario Arganzuela', 'Paseo de las Delicias 35, Arganzuela, Madrid', 40.402900, -3.694900, '600000006', 'arganzuela@example.org', TRUE),
        ('Punto de Ayuda Vallecas', 'Avenida de la Albufera 110, Puente de Vallecas, Madrid', 40.393800, -3.658900, '600000007', 'vallecas@example.org', FALSE),
        ('Hogar Vecinal Moncloa', 'Calle de la Princesa 90, Moncloa, Madrid', 40.433200, -3.720800, '600000008', 'moncloa@example.org', FALSE)
    RETURNING id, name
),
needs (shelter_name, item_name, category, urgency, quantity_needed, quantity_fulfilled) AS (
    VALUES
        ('Refugio Puerta del Sol', 'Cestas de alimentos', 'food', 'critical', 80, 25),
        ('Refugio Puerta del Sol', 'Abrigos de invierno', 'clothing', 'high', 40, 12),
        ('Refugio Puerta del Sol', 'Kits de higiene', 'hygiene', 'medium', 60, 60),
        ('Refugio Puerta del Sol', 'Botiquines basicos', 'medical', 'low', 15, 3),
        ('Hogar Lavapies', 'Leche infantil', 'food', 'high', 35, 10),
        ('Hogar Lavapies', 'Calcetines nuevos', 'clothing', 'low', 50, 20),
        ('Hogar Lavapies', 'Pasta dental', 'hygiene', 'critical', 70, 18),
        ('Hogar Lavapies', 'Vendas esteriles', 'medical', 'medium', 25, 8),
        ('Albergue Retiro', 'Arroz y legumbres', 'food', 'medium', 100, 45),
        ('Albergue Retiro', 'Mantas termicas', 'clothing', 'critical', 55, 17),
        ('Albergue Retiro', 'Jabon y champu', 'hygiene', 'low', 40, 0),
        ('Albergue Retiro', 'Mascarillas medicas', 'medical', 'high', 120, 75),
        ('Casa de Apoyo Chamartin', 'Comida enlatada', 'food', 'low', 90, 30),
        ('Casa de Apoyo Chamartin', 'Chaquetas impermeables', 'clothing', 'medium', 30, 11),
        ('Casa de Apoyo Chamartin', 'Pañales para adultos', 'hygiene', 'critical', 45, 9),
        ('Casa de Apoyo Chamartin', 'Analgesicos', 'medical', 'high', 60, 22),
        ('Refugio La Latina', 'Fruta y verdura', 'food', 'high', 65, 40),
        ('Refugio La Latina', 'Pantalones', 'clothing', 'medium', 35, 14),
        ('Refugio La Latina', 'Toallas', 'hygiene', 'low', 50, 50),
        ('Refugio La Latina', 'Gasas', 'medical', 'critical', 40, 16),
        ('Centro Solidario Arganzuela', 'Desayunos empaquetados', 'food', 'critical', 100, 32),
        ('Centro Solidario Arganzuela', 'Calzado resistente', 'clothing', 'high', 28, 7),
        ('Centro Solidario Arganzuela', 'Desinfectante de manos', 'hygiene', 'medium', 75, 35),
        ('Centro Solidario Arganzuela', 'Termometros', 'medical', 'low', 18, 5),
        ('Punto de Ayuda Vallecas', 'Pasta y arroz', 'food', 'medium', 85, 24),
        ('Punto de Ayuda Vallecas', 'Ropa infantil', 'clothing', 'critical', 45, 13),
        ('Punto de Ayuda Vallecas', 'Compresas higienicas', 'hygiene', 'high', 90, 61),
        ('Punto de Ayuda Vallecas', 'Guantes desechables', 'medical', 'low', 100, 0),
        ('Hogar Vecinal Moncloa', 'Agua embotellada', 'food', 'high', 120, 84),
        ('Hogar Vecinal Moncloa', 'Sudaderas', 'clothing', 'low', 32, 10),
        ('Hogar Vecinal Moncloa', 'Jaboncillos', 'hygiene', 'medium', 60, 21),
        ('Hogar Vecinal Moncloa', 'Suero fisiologico', 'medical', 'critical', 40, 19)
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
    needs.item_name,
    needs.category,
    needs.urgency,
    needs.quantity_needed,
    needs.quantity_fulfilled
FROM needs
JOIN inserted_shelters AS shelters ON shelters.name = needs.shelter_name;