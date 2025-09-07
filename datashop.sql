-- 1) Tạo LOGIN ở cấp server
CREATE LOGIN shop_reader WITH PASSWORD = '301104';

-- 2) Ánh xạ vào DB shop
USE shop;
CREATE USER shop_reader FOR LOGIN shop_reader;

-- 3) Cấp quyền chỉ đọc (mọi bảng)
EXEC sp_addrolemember 'db_datareader', 'shop_reader';

create database shop;
use shop
CREATE TABLE Products (
    ProductID INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(255) NOT NULL,          -- Tên dòng máy
    Company NVARCHAR(100),                -- Hãng sản xuất
    MaSP NVARCHAR(50) UNIQUE,             -- Mã sản phẩm
    Img NVARCHAR(255),                    -- Đường dẫn ảnh
    Price VARCHAR(50),                    -- Giá bán (lưu dạng text để chứa cả giá khuyến mãi)
    Star INT,                             -- Số sao đánh giá
    RateCount INT,                        -- Số lượt đánh giá
    PromoName NVARCHAR(50),               -- Tên loại khuyến mãi
    PromoValue NVARCHAR(50),              -- Giá trị khuyến mãi
    Screen NVARCHAR(100),                 -- Màn hình
    OS NVARCHAR(100),                     -- Hệ điều hành
    Camera NVARCHAR(100),                 -- Camera sau
    CameraFront NVARCHAR(100),            -- Camera trước
    CPU NVARCHAR(100),                    -- CPU
    RAM NVARCHAR(20),                     -- RAM
    ROM NVARCHAR(20),                     -- ROM
    MicroUSB NVARCHAR(100),               -- MicroUSB/Thẻ nhớ ngoài
    Battery NVARCHAR(100)                 -- Pin
);
INSERT INTO Products (
    Name, Company, MaSP, Img, Price, Star, RateCount, PromoName, PromoValue,
    Screen, OS, Camera, CameraFront, CPU, RAM, ROM, MicroUSB, Battery
) VALUES (
    N'SamSung Galaxy J4+', N'Samsung', N'Sam0', N'img/products/samsung-galaxy-j4-plus-pink-400x400.jpg', N'3.490.000', 3, 26, N'tragop', N'0',
    N'IPS LCD, 6.0'', HD+', N'Android 8.1 (Oreo)', N'13 MP', N'5 MP', N'Qualcomm Snapdragon 425 4 nhân 64-bit',
    N'2 GB', N'16 GB', N'MicroSD, hỗ trợ tối đa 256 GB', N'3300 mAh'
);

INSERT INTO Products (
    Name, Company, MaSP, Img, Price, Star, RateCount, PromoName, PromoValue,
    Screen, OS, Camera, CameraFront, CPU, RAM, ROM, MicroUSB, Battery
) VALUES (
    N'Xiaomi Mi 8 Lite', N'Xiaomi', N'Xia0', N'img/products/xiaomi-mi-8-lite-black-1-600x600.jpg', N'6.690.000', 0, 0, N'tragop', N'0',
    N'IPS LCD, 6.26'', Full HD+', N'Android 8.1 (Oreo)', N'12 MP và 5 MP (2 camera)', N'24 MP', N'Qualcomm Snapdragon 660 8 nhân',
    N'4 GB', N'64 GB', N'MicroSD, hỗ trợ tối đa 512 GB', N'3300 mAh, có sạc nhanh'
);
INSERT INTO Products (
    Name, Company, MaSP, Img, Price, Star, RateCount, PromoName, PromoValue,
    Screen, OS, Camera, CameraFront, CPU, RAM, ROM, MicroUSB, Battery
) VALUES (
N'Oppo F9', N'Oppo', N'Opp0', N'img/products/oppo-f9-red-600x600.jpg', N'7.690.000', 5, 188, N'giamgia', N'500.000',
N'LTPS LCD, 6.3'', Full HD+', N'ColorOS 5.2 (Android 8.1)', N'16 MP và 2 MP (2 camera)', N'25 MP', N'MediaTek Helio P60 8 nhân 64-bit',
N'4 GB', N'64 GB', N'MicroSD, hỗ trợ tối đa 256 GB', N'3500 mAh, có sạc nhanh'
);
INSERT INTO Products (
    Name, Company, MaSP, Img, Price, Star, RateCount, PromoName, PromoValue,
    Screen, OS, Camera, CameraFront, CPU, RAM, ROM, MicroUSB, Battery
) VALUES (
N'Nokia 5.1 Plus', N'Nokia', N'Nok0', N'img/products/nokia-51-plus-black-18thangbh-400x400.jpg', N'4.790.000', 5, 7, N'giamgia', N'250.000',
N'IPS LCD, 5.8'', HD+', N'Android One', N'13 MP và 5 MP (2 camera)', N'8 MP', N'MediaTek Helio P60 8 nhân 64-bit',
N'3 GB', N'32 GB', N'MicroSD, hỗ trợ tối đa 256 GB', N'3060 mAh, có sạc nhanh'
);
INSERT INTO Products (
    Name, Company, MaSP, Img, Price, Star, RateCount, PromoName, PromoValue,
    Screen, OS, Camera, CameraFront, CPU, RAM, ROM, MicroUSB, Battery
) VALUES (
N'Samsung Galaxy A8+ (2018)', N'Samsung', N'Sam1', N'img/products/samsung-galaxy-a8-plus-2018-gold-600x600.jpg', N'11.990.000', 0, 0, N'giamgia', N'1.500.000',
N'Super AMOLED, 6'', Full HD+', N'Android 7.1 (Nougat)', N'16 MP', N'16 MP và 8 MP (2 camera)', N'Exynos 7885 8 nhân 64-bit',
N'6 GB', N'64 GB', N'MicroSD, hỗ trợ tối đa 256 GB', N'3500 mAh, có sạc nhanh'
);
INSERT INTO Products (
    Name, Company, MaSP, Img, Price, Star, RateCount, PromoName, PromoValue,
    Screen, OS, Camera, CameraFront, CPU, RAM, ROM, MicroUSB, Battery
) VALUES (
N'iPhone X 256GB Silver', N'Apple', N'App0', N'img/products/iphone-x-256gb-silver-400x400.jpg', N'31.990.000', 4, 10, N'giareonline', N'27.990.000',
N'OLED, 5.8'', Super Retina', N'iOS 11', N'2 camera 12 MP', N'7 MP', N'Apple A11 Bionic 6 nhân',
N'3 GB', N'256 GB', N'Không', N'2716 mAh, có sạc nhanh'
);
INSERT INTO Products (
    Name, Company, MaSP, Img, Price, Star, RateCount, PromoName, PromoValue,
    Screen, OS, Camera, CameraFront, CPU, RAM, ROM, MicroUSB, Battery
) VALUES (
N'Oppo A3s 32GB', N'Oppo', N'Opp1', N'img/products/oppo-a3s-32gb-600x600.jpg', N'4.690.000', 0, 0, N'tragop', N'0',
N'IPS LCD, 6.2'', HD+', N'Android 8.1 (Oreo)', N'13 MP và 2 MP (2 camera)', N'8 MP', N'Qualcomm Snapdragon 450 8 nhân 64-bit',
N'3 GB', N'32 GB', N'MicroSD, hỗ trợ tối đa 256 GB', N'4230 mAh'
);
INSERT INTO Products (
    Name, Company, MaSP, Img, Price, Star, RateCount, PromoName, PromoValue,
    Screen, OS, Camera, CameraFront, CPU, RAM, ROM, MicroUSB, Battery
) VALUES (
N'Samsung Galaxy J8', N'Samsung', N'Sam2', N'img/products/samsung-galaxy-j8-600x600-600x600.jpg', N'6.290.000', 0, 0, N'giamgia', N'500.000',
N'Super AMOLED, 6.0'', HD+', N'Android 8.0 (Oreo)', N'16 MP và 5 MP (2 camera)', N'16 MP', N'Qualcomm Snapdragon 450 8 nhân 64-bit',
N'3 GB', N'32 GB', N'MicroSD, hỗ trợ tối đa 256 GB', N'3500 mAh'
);
INSERT INTO Products (
    Name, Company, MaSP, Img, Price, Star, RateCount, PromoName, PromoValue,
    Screen, OS, Camera, CameraFront, CPU, RAM, ROM, MicroUSB, Battery
) VALUES (
N'iPad 2018 Wifi 32GB', N'Apple', N'App1', N'img/products/ipad-wifi-32gb-2018-thumb-600x600.jpg', N'8.990.000', 0, 0, N'tragop', N'0',
N'LED-backlit LCD, 9.7p''', N'iOS 11.3', N'8 MP', N'1.2 MP', N'Apple A10 Fusion, 2.34 GHz',
N'2 GB', N'32 GB', N'Không', N'Chưa có thông số cụ thể'
);
INSERT INTO Products (
    Name, Company, MaSP, Img, Price, Star, RateCount, PromoName, PromoValue,
    Screen, OS, Camera, CameraFront, CPU, RAM, ROM, MicroUSB, Battery
) VALUES (
N'iPhone 7 Plus 32GB', N'Apple', N'App2', N'img/products/iphone-7-plus-32gb-hh-600x600.jpg', N'17.000.000', 0, 0, N'giareonline', N'16.990.000',
N'LED-backlit IPS LCD, 5.5'', Retina HD', N'iOS 11', N'2 camera 12 MP', N'7 MP', N'Apple A10 Fusion 4 nhân 64-bit',
N'3 GB', N'32 GB', N'Không', N'2900 mAh'
);








