-- Cloud Kitchen Database Seed File
-- This file contains all the data for the cloud kitchen application

-- Create the enum types first
CREATE TYPE meal_type AS ENUM ('breakfast', 'lunch', 'dinner');
CREATE TYPE order_status AS ENUM ('pending', 'preparing', 'ready', 'delivered', 'cancelled');

-- Categories table
INSERT INTO categories (id, name, meal_type, display_order) VALUES
('7355ece2-4c0d-457d-bd8e-741788f90d92', 'South Indian Breakfast', 'breakfast', 1),
('edcf3d12-a267-47d3-b985-bcc4d639f2b1', 'Veg Biryani', 'lunch', 1),
('0325c38b-2bc1-4087-b081-157cbf8e3c1b', 'Non-Veg Biryani', 'lunch', 2),
('20f1298c-c5a0-4913-82f0-19b937cf2f8e', 'Curries', 'lunch', 3),
('7d4e5139-c790-4b11-9698-31fac6614b9d', 'Rice', 'lunch', 4),
('da505e2a-2a33-4e33-8858-52dd7c81bf3f', 'Non-Veg Biryani', 'dinner', 1),
('8c08d5c9-bcb2-416e-8aae-1eeb46cfc8e8', 'Curries', 'dinner', 2),
('4a9910a6-6761-4418-a523-343b0516cc3c', 'Rice', 'dinner', 3),
('ae5a4b06-3f81-42b3-aacb-12bc9cad8558', 'Grilled Items', 'dinner', 4);

-- Menu items table
INSERT INTO menu_items (id, name, description, price, image_url, category_id, is_available, display_order) VALUES
-- Breakfast items
('6554de55-9179-41de-846f-c7e81a0fb712', 'Plain Idly', 'Soft steamed rice cakes served with sambar and chutney', 45.00, '/attached_assets/generated_images/South_Indian_plain_idly_12883342.png', '7355ece2-4c0d-457d-bd8e-741788f90d92', 1, 1),
('f1e1c235-6f67-4c0b-bffb-5b21eeaa2e29', 'Millet Idly', 'Healthy millet idlies served with sambar and chutney', 55.00, '/attached_assets/generated_images/Millet_idly_South_Indian_25db8f53.png', '7355ece2-4c0d-457d-bd8e-741788f90d92', 1, 2),
('ee5a6857-d80f-4266-a5d0-f5f46603515a', 'Ghee Idly', 'Soft idlies topped with ghee, served with sambar and chutney', 65.00, '/attached_assets/generated_images/Ghee_idly_with_butter_69846bea.png', '7355ece2-4c0d-457d-bd8e-741788f90d92', 1, 3),
('c53fb853-4d68-456f-a1ff-d000c5533356', 'Plain Dosa', 'Crispy rice and lentil crepe served with sambar and chutney', 55.00, '/attached_assets/generated_images/Plain_South_Indian_dosa_ef29df95.png', '7355ece2-4c0d-457d-bd8e-741788f90d92', 1, 4),
('1257153d-b048-464c-b390-c41d27ec4fca', 'Masala Dosa', 'Crispy dosa filled with spiced potato curry', 75.00, '/attached_assets/generated_images/Masala_dosa_with_filling_67439982.png', '7355ece2-4c0d-457d-bd8e-741788f90d92', 1, 5),
('25b745d0-fadd-473b-afea-ad8efcd05fe8', 'Onion Dosa', 'Crispy dosa topped with caramelized onions', 65.00, '/attached_assets/generated_images/Onion_dosa_crispy_crepe_dc1011eb.png', '7355ece2-4c0d-457d-bd8e-741788f90d92', 1, 6),
('5dd47b0b-218c-46ac-989c-95c07f2e632d', 'Ghee Dosa', 'Crispy dosa roasted in pure ghee', 85.00, '/attached_assets/generated_images/Ghee_dosa_golden_crispy_5dbce994.png', '7355ece2-4c0d-457d-bd8e-741788f90d92', 1, 7),
('09df6aa2-0860-4a41-8ba7-7ca3c115f9de', 'Plain Wada', 'Deep-fried lentil donuts served with sambar and chutney', 35.00, '/attached_assets/generated_images/Plain_wada_lentil_donuts_c05dd214.png', '7355ece2-4c0d-457d-bd8e-741788f90d92', 1, 8),
('9615b997-140c-4daa-9446-78971a0ab7ad', 'Mysore Bonda', 'Fluffy deep-fried dumplings served with coconut chutney', 40.00, '/attached_assets/generated_images/Mysore_bonda_fluffy_dumplings_b213656c.png', '7355ece2-4c0d-457d-bd8e-741788f90d92', 1, 9),

-- Lunch items
('1a46bb9c-0d2c-4718-b4d7-cebefc998f81', 'Vegetable Biryani', 'Aromatic basmati rice cooked with mixed vegetables and traditional spices', 120.00, '/attached_assets/generated_images/Vegetable_biryani_rice_dish_19276e8a.png', 'edcf3d12-a267-47d3-b985-bcc4d639f2b1', 1, 1),
('d04363ca-67e7-493b-bfc7-84047f7c1b89', 'Chicken Biryani', 'Fragrant basmati rice cooked with tender chicken pieces and exotic spices', 180.00, '/attached_assets/generated_images/Chicken_biryani_saffron_rice_d19da331.png', '0325c38b-2bc1-4087-b081-157cbf8e3c1b', 1, 1),
('a3b38f80-e325-4134-8f2e-f9428dbda2a4', 'Chicken Curry', 'Tender chicken cooked in rich, spiced gravy', 150.00, '/attached_assets/generated_images/Chicken_curry_spiced_gravy_61e0a3eb.png', '20f1298c-c5a0-4913-82f0-19b937cf2f8e', 1, 1),
('f2c0e25d-2128-4c4f-8bed-897859aa789d', 'Mutton Curry', 'Succulent mutton pieces slow-cooked in aromatic curry', 220.00, '/attached_assets/generated_images/Mutton_curry_dark_sauce_7176704d.png', '20f1298c-c5a0-4913-82f0-19b937cf2f8e', 1, 2),
('67ee6435-1f3b-4988-bbab-89da041d77ac', 'White Rice', 'Steamed basmati rice - perfect accompaniment to curries', 50.00, '/attached_assets/generated_images/White_basmati_rice_steamed_82523eb3.png', '7d4e5139-c790-4b11-9698-31fac6614b9d', 1, 1),
('d04668d2-af98-4668-9f7e-dd478d4fb400', 'Bhagara Rice', 'Fragrant rice cooked with whole spices and fried onions', 80.00, '/attached_assets/generated_images/Bhagara_rice_with_spices_99c5b76a.png', '7d4e5139-c790-4b11-9698-31fac6614b9d', 1, 2),

-- Dinner items
('0da75396-4d10-48f4-8cf3-e3b2371645eb', 'Chicken Biryani', 'Fragrant basmati rice cooked with tender chicken pieces and exotic spices', 180.00, '/attached_assets/generated_images/Chicken_biryani_saffron_rice_d19da331.png', 'da505e2a-2a33-4e33-8858-52dd7c81bf3f', 1, 1),
('ea6d73ea-c3c3-4e04-8cd7-678110197220', 'Chicken Curry', 'Tender chicken cooked in rich, spiced gravy', 150.00, '/attached_assets/generated_images/Chicken_curry_spiced_gravy_61e0a3eb.png', '8c08d5c9-bcb2-416e-8aae-1eeb46cfc8e8', 1, 1),
('a5775a58-b71d-4be6-8f3f-11968f2d53a6', 'Mutton Curry', 'Succulent mutton pieces slow-cooked in aromatic curry', 220.00, '/attached_assets/generated_images/Mutton_curry_dark_sauce_7176704d.png', '8c08d5c9-bcb2-416e-8aae-1eeb46cfc8e8', 1, 2),
('96f3226d-4168-4cc1-a658-f8e6b7b8029f', 'White Rice', 'Steamed basmati rice - perfect accompaniment to curries', 50.00, '/attached_assets/generated_images/White_basmati_rice_steamed_82523eb3.png', '4a9910a6-6761-4418-a523-343b0516cc3c', 1, 1),
('2f31b031-147a-434a-973d-4b14ce21b175', 'Bhagara Rice', 'Fragrant rice cooked with whole spices and fried onions', 80.00, '/attached_assets/generated_images/Bhagara_rice_with_spices_99c5b76a.png', '4a9910a6-6761-4418-a523-343b0516cc3c', 1, 2),
('53f78346-1ad5-4367-88ec-34c20674e369', 'Chicken Tikka', 'Marinated chicken chunks grilled to perfection', 165.00, '/attached_assets/generated_images/Chicken_tikka_grilled_chunks_20433b5c.png', 'ae5a4b06-3f81-42b3-aacb-12bc9cad8558', 1, 1),
('aaa8c92c-1332-4a30-9937-15940f59c066', 'Chicken Kabab', 'Spiced chicken kababs grilled over charcoal', 175.00, '/attached_assets/generated_images/Chicken_kabab_grilled_skewers_5a978039.png', 'ae5a4b06-3f81-42b3-aacb-12bc9cad8558', 1, 2),
('83805dfd-cfd3-426e-8467-6f6966da376c', 'Chicken Legs (4 pcs)', 'Marinated chicken drumsticks grilled with tandoor spices', 195.00, '/attached_assets/generated_images/Chicken_drumsticks_grilled_legs_d0b5ceaa.png', 'ae5a4b06-3f81-42b3-aacb-12bc9cad8558', 1, 3),
('475db5e6-7d8d-48e4-b8f8-538c319642db', 'Chicken Wings (4 pcs)', 'Spicy chicken wings grilled to crispy perfection', 145.00, '/attached_assets/generated_images/Chicken_wings_grilled_spicy_389242cb.png', 'ae5a4b06-3f81-42b3-aacb-12bc9cad8558', 1, 4);