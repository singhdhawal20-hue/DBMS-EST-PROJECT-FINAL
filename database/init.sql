
DROP DATABASE IF EXISTS inventory_db;
CREATE DATABASE inventory_db;
USE inventory_db;


CREATE TABLE Supplier (
    Supplier_ID INT PRIMARY KEY AUTO_INCREMENT,
    Supplier_Name VARCHAR(100) NOT NULL,
    Contact_Person VARCHAR(100),
    Phone VARCHAR(15),
    Email VARCHAR(100),
    Address TEXT
);


CREATE TABLE Product (
    Product_ID INT PRIMARY KEY AUTO_INCREMENT,
    Product_Name VARCHAR(100) NOT NULL,
    Description TEXT,
    Unit_Price DECIMAL(10, 2) NOT NULL,
    Stock_Quantity INT DEFAULT 0,
    Reorder_Level INT DEFAULT 10
);


CREATE TABLE Purchase (
    Purchase_ID INT PRIMARY KEY AUTO_INCREMENT,
    Product_ID INT,
    Supplier_ID INT,
    Quantity INT NOT NULL,
    Unit_Cost DECIMAL(10, 2) NOT NULL,
    Total_Amount DECIMAL(10, 2),
    Purchase_Date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Product_ID) REFERENCES Product(Product_ID),
    FOREIGN KEY (Supplier_ID) REFERENCES Supplier(Supplier_ID)
);

CREATE TABLE Sale (
    Sale_ID INT PRIMARY KEY AUTO_INCREMENT,
    Product_ID INT,
    Customer_Name VARCHAR(100),
    Quantity INT NOT NULL,
    Unit_Price DECIMAL(10, 2) NOT NULL,
    Total_Amount DECIMAL(10, 2),
    Sale_Date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Product_ID) REFERENCES Product(Product_ID)
);


CREATE TABLE DiscountedProducts (
    Discount_ID INT PRIMARY KEY AUTO_INCREMENT,
    Product_ID INT,
    Supplier_ID INT,
    Original_Price DECIMAL(10, 2),
    Discounted_Price DECIMAL(10, 2),
    Discount_Percentage DECIMAL(5, 2),
    Start_Date DATE,
    End_Date DATE,
    Is_Active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (Product_ID) REFERENCES Product(Product_ID),
    FOREIGN KEY (Supplier_ID) REFERENCES Supplier(Supplier_ID)
);


CREATE TABLE Supplier_Product (
    Supplier_ID INT,
    Product_ID INT,
    Base_Price DECIMAL(10, 2) NOT NULL,
    Supplier_Stock INT DEFAULT 0,
    PRIMARY KEY (Supplier_ID, Product_ID),
    FOREIGN KEY (Supplier_ID) REFERENCES Supplier(Supplier_ID),
    FOREIGN KEY (Product_ID) REFERENCES Product(Product_ID)
);


CREATE TABLE Audit_Log (
    Log_ID INT PRIMARY KEY AUTO_INCREMENT,
    Table_Name VARCHAR(50),
    Action VARCHAR(10),
    Record_ID INT,
    Details TEXT,
    Timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);


CREATE VIEW LowStock_View AS
SELECT 
    Product_ID, 
    Product_Name, 
    Stock_Quantity, 
    Reorder_Level
FROM Product
WHERE Stock_Quantity <= Reorder_Level;


CREATE VIEW Supplier_Catalog_View AS
SELECT 
    sp.Supplier_ID,
    s.Supplier_Name,
    sp.Product_ID,
    p.Product_Name,
    sp.Base_Price,
    sp.Supplier_Stock,
    COALESCE(dp.Discounted_Price, sp.Base_Price) AS Current_Price,
    dp.Discount_Percentage,
    CASE WHEN dp.Discount_ID IS NOT NULL THEN TRUE ELSE FALSE END AS Is_Discounted
FROM Supplier_Product sp
JOIN Supplier s ON sp.Supplier_ID = s.Supplier_ID
JOIN Product p ON sp.Product_ID = p.Product_ID
LEFT JOIN DiscountedProducts dp ON sp.Supplier_ID = dp.Supplier_ID 
    AND sp.Product_ID = dp.Product_ID 
    AND dp.Is_Active = TRUE 
    AND CURDATE() BETWEEN dp.Start_Date AND dp.End_Date;
