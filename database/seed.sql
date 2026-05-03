
USE inventory_db;


INSERT INTO Supplier (Supplier_Name, Contact_Person, Phone, Email, Address) VALUES
('TechWorld Solutions', 'John Doe', '9876543210', 'john@techworld.com', '123 Silicon Valley, CA'),
('MegaCorp Supplies', 'Jane Smith', '8765432109', 'jane@megacorp.com', '456 Industrial Park, NY'),
('Global Trade Co.', 'Bob Wilson', '7654321098', 'bob@globaltrade.com', '789 Trade Center, TX'),
('Local Hardware', 'Alice Brown', '6543210987', 'alice@localhw.com', '321 Main St, Localville');


INSERT INTO Product (Product_Name, Description, Unit_Price, Stock_Quantity, Reorder_Level) VALUES
('Laptop Pro', 'High performance laptop for developers', 1200.00, 50, 10),
('Wireless Mouse', 'Ergonomic wireless mouse', 25.00, 200, 20),
('Mechanical Keyboard', 'RGB Mechanical keyboard', 80.00, 100, 15),
('Monitor 27"', '4K UHD Monitor', 300.00, 30, 5),
('USB-C Hub', '7-in-1 USB-C Hub', 45.00, 80, 12);


INSERT INTO Purchase (Product_ID, Supplier_ID, Quantity, Unit_Cost, Total_Amount, Purchase_Date) VALUES
(1, 1, 10, 1100.00, 11000.00, DATE_SUB(NOW(), INTERVAL 10 DAY)),
(2, 1, 50, 20.00, 1000.00, DATE_SUB(NOW(), INTERVAL 9 DAY)),
(3, 2, 30, 70.00, 2100.00, DATE_SUB(NOW(), INTERVAL 8 DAY)),
(4, 3, 5, 250.00, 1250.00, DATE_SUB(NOW(), INTERVAL 7 DAY));


INSERT INTO Sale (Product_ID, Customer_Name, Quantity, Unit_Price, Total_Amount, Sale_Date) VALUES
(1, 'Aditya Yadav', 2, 1200.00, 2400.00, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(2, 'Dhawal Jamwal', 5, 25.00, 125.00, DATE_SUB(NOW(), INTERVAL 4 DAY)),
(3, 'Harshit', 1, 80.00, 80.00, DATE_SUB(NOW(), INTERVAL 3 DAY));


INSERT INTO DiscountedProducts (Product_ID, Supplier_ID, Original_Price, Discounted_Price, Discount_Percentage, Start_Date, End_Date) VALUES
(1, 1, 1200.00, 1080.00, 10.00, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY)),
(4, 3, 300.00, 255.00, 15.00, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 15 DAY));


INSERT INTO Supplier_Product (Supplier_ID, Product_ID, Base_Price, Supplier_Stock) VALUES
(1, 1, 1100.00, 100), 
(1, 2, 20.00, 500),   
(2, 3, 70.00, 300),   
(3, 4, 250.00, 50),   
(3, 5, 40.00, 200),   
(4, 2, 22.00, 100);   
