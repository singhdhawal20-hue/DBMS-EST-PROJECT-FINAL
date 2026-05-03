-- Triggers for Inventory Management System
USE inventory_db;

DELIMITER //

-- 1. Trigger to update stock after a purchase
CREATE TRIGGER After_Purchase_Insert
AFTER INSERT ON Purchase
FOR EACH ROW
BEGIN
    UPDATE Product 
    SET Stock_Quantity = Stock_Quantity + NEW.Quantity
    WHERE Product_ID = NEW.Product_ID;

    -- Decrement supplier's own stock
    UPDATE Supplier_Product
    SET Supplier_Stock = Supplier_Stock - NEW.Quantity
    WHERE Supplier_ID = NEW.Supplier_ID AND Product_ID = NEW.Product_ID;
    
    INSERT INTO Audit_Log (Table_Name, Action, Record_ID, Details)
    VALUES ('Purchase', 'INSERT', NEW.Purchase_ID, CONCAT('Added ', NEW.Quantity, ' to Product ', NEW.Product_ID, ' from Supplier ', NEW.Supplier_ID));
END //

-- 2. Trigger to update stock after a sale
CREATE TRIGGER After_Sale_Insert
AFTER INSERT ON Sale
FOR EACH ROW
BEGIN
    UPDATE Product 
    SET Stock_Quantity = Stock_Quantity - NEW.Quantity
    WHERE Product_ID = NEW.Product_ID;
    
    INSERT INTO Audit_Log (Table_Name, Action, Record_ID, Details)
    VALUES ('Sale', 'INSERT', NEW.Sale_ID, CONCAT('Reduced ', NEW.Quantity, ' from Product ', NEW.Product_ID));
END //

-- 3. Trigger to alert/log low stock (simplified as an audit log entry)
CREATE TRIGGER After_Product_Update_Stock
AFTER UPDATE ON Product
FOR EACH ROW
BEGIN
    IF NEW.Stock_Quantity <= NEW.Reorder_Level AND OLD.Stock_Quantity > NEW.Reorder_Level THEN
        INSERT INTO Audit_Log (Table_Name, Action, Record_ID, Details)
        VALUES ('Product', 'LOW_STOCK', NEW.Product_ID, CONCAT('Stock low for ', NEW.Product_Name, ': ', NEW.Stock_Quantity));
    END IF;
END //

DELIMITER ;
