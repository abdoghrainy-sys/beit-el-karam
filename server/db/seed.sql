-- ==============================================================================
-- Beit El Karam (بيت الكرم) - Seed Data
-- Location: server/db/seed.sql
-- Contains:
--   1. The 6 Required Categories
--   2. 22 Authentic Egyptian Dishes with realistic EGP prices
--   3. Sample Admin & Customer Users
--   4. Sample Order & Reservation for instant testing
-- ==============================================================================

-- Clean existing data before reseeding
DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM reservations;
DELETE FROM menu_items;
DELETE FROM categories;
DELETE FROM users;

-- -----------------------------------------------------------------------------
-- 1. USERS SEED (Admin & Customer)
-- Password for both accounts is: '123456'
-- -----------------------------------------------------------------------------
INSERT INTO users (name, email, phone, password_hash, role) VALUES
('إدارة بيت الكرم', 'admin@beitelkaram.com', '01141857599', '$2a$10$cf1UlI9SoTGS1CzXpmu2O.7svq5jWUzhL9VncAc3CsbV5dPbxfH.S', 'admin'),
('أحمد محمود الشناوي', 'ahmed@gmail.com', '01012345678', '$2a$10$cf1UlI9SoTGS1CzXpmu2O.7svq5jWUzhL9VncAc3CsbV5dPbxfH.S', 'customer');

-- -----------------------------------------------------------------------------
-- 2. CATEGORIES SEED (الأقسام الستة الأساسية)
-- -----------------------------------------------------------------------------
INSERT INTO categories (name_ar, name_en, slug, display_order) VALUES
('فطار مصري', 'Egyptian Breakfast', 'breakfast', 1),
('كشري', 'Koshary', 'koshary', 2),
('مشويات', 'Grills', 'grills', 3),
('طواجن', 'Tajines', 'tajines', 4),
('حلويات', 'Desserts', 'desserts', 5),
('مشروبات', 'Drinks', 'drinks', 6);

-- -----------------------------------------------------------------------------
-- 3. MENU ITEMS SEED (22 طبق ومشروب مصري أصيل بأسعار واقعية بالجنيه المصري)
-- -----------------------------------------------------------------------------
INSERT INTO menu_items (category_id, name_ar, name_en, description_ar, price, image_url, is_available) VALUES

-- [1] فطار مصري (Egyptian Breakfast)
(1, 'طبق فول بلدي بالزيت الحار والليمون', 'Foul with Hot Flaxseed Oil', 'فول مدمس على الطريقة المصرية الأصيلة مع كمون، ليمون وزيت حار وطحينة سمسم بلدي، يقدم مع عيش بلدي ساخن ومخلل', 35.00, 'https://images.unsplash.com/photo-1590301157890-4810ed352733?auto=format&fit=crop&w=800&q=80', true),
(1, 'طاسة فلافل محشية عين كشك', 'Stuffed Spicy Falafel Pan', '٤ أقراص فلافل بلدي مقرمشة محشية خلطة شطة وبصل وطماطم ومغطاة بالسمسم المحمص، تقدم مع باذنجان مخلل', 30.00, 'https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?auto=format&fit=crop&w=800&q=80', true),
(1, 'طاسة بيض بلدي بالبسطرمة الفلاحي', 'Eggs with Pastrami Pan', 'بيض بلدي طازج مطهو في السمنة البلدي الفلاحي مع شرائح البسطرمة المتبلة بالثوم والحلبة', 65.00, 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80', true),
(1, 'شكشوكة مصرية بالطماطم والبهارات', 'Traditional Egyptian Shakshouka', 'بيض بلدي في صلصة طماطم مسبكة مع فلفل رومي وبصل وتوابل شرقية دافئة', 45.00, 'https://images.unsplash.com/photo-1590412200988-a436970781fa?auto=format&fit=crop&w=800&q=80', true),

-- [2] كشري (Koshary)
(2, 'كشري بيت الكرم المخصوص (حجم كبير)', 'Signature Koshary Bowl (Large)', 'الخلطة السرية: أرز بالشعرية، عدس أسود بجبة، نوعين مكرونة، حمص الشام، وبصل مقلي ذهبي مقرمش مع أكياس الصلصة والدقة وشطة الزيت الحارة', 55.00, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80', true),
(2, 'طاجن كشري فرن باللحمة المفرومة البلدي', 'Baked Koshary Tajine with Minced Meat', 'كشري مخبوز في طاجن فخار بالفرن ومغطى بطبقة سخية من اللحم المفروم المتبل وصلصة الطماطم الحارة', 80.00, 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80', true),
(2, 'طبق كشري إكسترا كبدة إسكندراني', 'Koshary with Alexandrian Liver', 'كشري بيت الكرم الفاخر تعلوه كبدة بقري إسكندراني مشوحة بالثوم والفلفل الحار والخل والليمون', 95.00, 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80', true),

-- [3] مشويات (Grills)
(3, 'نصف كيلو مشكل كباب وكفتة ضاني', 'Mixed Lamb Kebab & Kofta (1/2 Kg)', 'نصف كيلو من كباب اللحم البتلو الطري وكفتة الضاني المشوية على الفحم الحجري، يقدم مع أرز بسمتي، سلطة بلدي، سلطة طحينة وخبز', 390.00, 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80', true),
(3, 'فرخة كاملة مشوية شيش على الفحم', 'Whole Charcoal Grilled Shish Chicken', 'دجاجة طازجة متبلة بخلطة بهارات الحاتي والزبادي، مشوية على الفحم وتقدم مع بطاطس محمرة، ثومية، مخلل وخبز', 230.00, 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80', true),
(3, 'وجبة ربع كفتة حاتي بلدي', 'Quarter Kg Grilled Kofta Plate', 'أسياخ كفتة بلدي مشوية على الجريل مع بقدونس طازج، أرز شعرية، سلطة خضراء وطحينة بيضاء', 140.00, 'https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=800&q=80', true),
(3, 'شيش طاووق دجاج مشوي متبل', 'Grilled Chicken Shish Tawook', 'أوراك دجاج مخلية متبلة بالزبادي والليمون والأعشاب ومشوية مع قطع الفلفل الملون والبصل والطماطم', 190.00, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80', true),

-- [4] طواجن (Tajines)
(4, 'طاجن عكاوي بالبصل الأورما في الفرن', 'Braised Oxtail Tajine with Baby Onions', 'قطع عكاوي بقري فاخرة تطهى ببطء في طاجن فخار مع بصل أورما مكرمل وصوص بهارات لحمة غني وغليظ', 295.00, 'https://images.unsplash.com/photo-1541518763669-27fef04b14ea?auto=format&fit=crop&w=800&q=80', true),
(4, 'طاجن ملوخية خضراء مصرية بالطشة الفلاحي', 'Egyptian Green Molokhia with Garlic Tasha', 'ملوخية خضراء مفرومة طازجة مع مرقة بط غنية وطشة الثوم المقلي والكزبرة الجافة بالسمنة البلدي', 95.00, 'https://images.unsplash.com/photo-1574484284002-952d92456975?auto=format&fit=crop&w=800&q=80', true),
(4, 'طاجن بامية باللحمة الضاني البلدي', 'Okra Tajine with Tender Lamb', 'بامية خضراء صغيرة مطهوة في صلصة طماطم بالثوم والليمون مع قطع لحم ضاني متبلة تذوب في الفم', 240.00, 'https://images.unsplash.com/photo-1547496502-affa22d38842?auto=format&fit=crop&w=800&q=80', true),
(4, 'طاجن لسان عصفور بالموزة البتلو', 'Orzo Tajine with Veal Shank', 'مكرونة لسان عصفور محمرة بالسمن البلدي مع قطع موزة بتلو طرية مطهوة في الفرن', 260.00, 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80', true),

-- [5] حلويات (Desserts)
(5, 'طاجن أم علي بالمكسرات والقشطة البلدي', 'Om Ali with Nuts & Fresh Cream', 'رقائق عجين الميلفاي الذهبية المغمورة في حليب ساخن غني مع فستق ولوز وبندق تعلوها طبقة سميكة من القشطة البلدي المحمرة', 65.00, 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=800&q=80', true),
(5, 'طاجن أرز باللبن فرن بالقشطة وعسل النحل', 'Oven-Baked Rice Pudding with Cream & Honey', 'أرز مصري بالحليب كامل الدسم والكريمة ومحمر تحت شواية الفرن مع رشة قرفة وعسل نحل طبيعي', 45.00, 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=800&q=80', true),
(5, 'قنبلة بيت الكرم الفاخرة', 'Beit El Karam Mega Dessert Bomb', 'كوب طبقات مدهش يجمع بين أرز باللبن، قطع بسبوسة، كنافة، قشطة بلدي، قطع مانجو ومكسرات مطحونة', 75.00, 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80', true),
(5, 'طبق مشكل بسبوسة وكنافة عثملية بالسمن البلدي', 'Mixed Basbousa & Kunafa Plate', 'قطع بسبوسة مرملة بالسمن الفلاحي وكنافة محشية قشطة طبيعية مع شربات خفيف وفستق حلبي', 70.00, 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=80', true),

-- [6] مشروبات (Drinks)
(6, 'شاي كشري مصري بالنعناع الأخضر البلدي', 'Egyptian Koshary Tea with Fresh Mint', 'شاي مصري أحمر ثقيل يُقدم في كوب زجاجي مع حبات السكر حسب الرغبة وأوراق النعناع الفريش', 20.00, 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80', true),
(6, 'كركديه أسواني مثلج مفرود', 'Chilled Aswan Hibiscus Drink', 'مشروب الكركديه الأسواني الطبيعي المنعش، منقوع ببطء ومثلج ليطفئ حرارة الصيف', 30.00, 'https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=800&q=80', true),
(6, 'سوبيا مثلجة برغوة جوز الهند', 'Cold Egyptian Sobia with Coconut Foam', 'سوبيا الرحماني الشهيرة بالحليب الطبيعي ولمسة جوز الهند الباردة والمميزة', 35.00, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80', true),
(6, 'عصير ليمون بالنعناع فريش مثلج', 'Fresh Lemon Mint Breeze', 'ليمون طازج معصور مع أوراق النعناع ومخفوق مع الثلج المجروش لنكهة منعشة بعد الوجبة', 35.00, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80', true);

-- -----------------------------------------------------------------------------
-- 4. SAMPLE ORDER & RESERVATION (للتجربة المباشرة في لوحة التحكم)
-- -----------------------------------------------------------------------------
-- طلب تجريبي
INSERT INTO orders (user_id, customer_name, customer_phone, order_type, delivery_address, total_price, status, notes)
VALUES (2, 'أحمد محمود الشناوي', '01012345678', 'delivery', 'شارع التسعين الشمالي، بجوار مجمع البنوك، التجمع الخامس', 475.00, 'بيتحضر', 'يرجى زيادة الدقة والشطة مع الكشري');

INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price, subtotal) VALUES
(1, 5, 2, 55.00, 110.00), -- 2 كشري بيت الكرم كبير
(1, 12, 1, 295.00, 295.00), -- 1 طاجن عكاوي بالبصل الأورما
(1, 21, 1, 35.00, 35.00), -- 1 سوبيا
(1, 22, 1, 35.00, 35.00); -- 1 ليمون بالنعناع

-- حجز طاولة تجريبي
INSERT INTO reservations (user_id, customer_name, customer_phone, reservation_date, reservation_time, guest_count, status, special_requests)
VALUES (2, 'أحمد محمود الشناوي', '01012345678', CURRENT_DATE + INTERVAL '1 day', '20:00:00', 4, 'مؤكد', 'طاولة عائلية هادئة بمناسبة عيد ميلاد');
