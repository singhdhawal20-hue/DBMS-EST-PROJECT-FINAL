
USE inventory_db;

DELIMITER //


CREATE PROCEDURE Add_Purchase(
    IN p_product_id INT,
    IN p_supplier_id INT,
    IN p_quantity INT,
    IN p_unit_cost DECIMAL(10, 2)
)
BEGIN
    DECLARE v_total_amount DECIMAL(10, 2);
    SET v_total_amount = p_quantity * p_unit_cost;
    
    INSERT INTO Purchase (Product_ID, Supplier_ID, Quantity, Unit_Cost, Total_Amount)
    VALUES (p_product_id, p_supplier_id, p_quantity, p_unit_cost, v_total_amount);
    
    
END //


CREATE PROCEDURE Process_Sale(
    IN p_product_id INT,
    IN p_customer_name VARCHAR(100),
    IN p_quantity INT,
    IN p_unit_price DECIMAL(10, 2)
)
BEGIN
    DECLARE v_current_stock INT;
    DECLARE v_total_amount DECIMAL(10, 2);
    
    SELECT Stock_Quantity INTO v_current_stock FROM Product WHERE Product_ID = p_product_id;
    
    IF v_current_stock < p_quantity THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient stock for this sale';
    ELSE
        SET v_total_amount = p_quantity * p_unit_price;
        INSERT INTO Sale (Product_ID, Customer_Name, Quantity, Unit_Price, Total_Amount)
        VALUES (p_product_id, p_customer_name, p_quantity, p_unit_price, v_total_amount);
        
       
    END IF;
END //


CREATE PROCEDURE Add_Discount(
    IN p_product_id INT,
    IN p_supplier_id INT,
    IN p_discount_percent DECIMAL(5, 2),
    IN p_start_date DATE,
    IN p_end_date DATE
)
BEGIN
    DECLARE v_orig_price DECIMAL(10, 2);
    DECLARE v_disc_price DECIMAL(10, 2);
    
    SELECT Unit_Price INTO v_orig_price FROM Product WHERE Product_ID = p_product_id;
    
    SET v_disc_price = v_orig_price - (v_orig_price * (p_discount_percent / 100));
    
    INSERT INTO DiscountedProducts (Product_ID, Supplier_ID, Original_Price, Discounted_Price, Discount_Percentage, Start_Date, End_Date)
    VALUES (p_product_id, p_supplier_id, v_orig_price, v_disc_price, p_discount_percent, p_start_date, p_end_date);
END //


CREATE FUNCTION Get_Product_Stock(p_product_id INT) RETURNS INT DETERMINISTIC
BEGIN
    DECLARE v_stock INT;
    SELECT Stock_Quantity INTO v_stock FROM Product WHERE Product_ID = p_product_id;
    RETURN IFNULL(v_stock, 0);
END //


CREATE FUNCTION Calculate_Total_Sales(p_start_date DATE, p_end_date DATE) RETURNS DECIMAL(10, 2) DETERMINISTIC
BEGIN
    DECLARE v_total DECIMAL(10, 2);
    SELECT SUM(Total_Amount) INTO v_total FROM Sale 
    WHERE Sale_Date BETWEEN p_start_date AND p_end_date;
    RETURN IFNULL(v_total, 0.00);
END //

DELIMITER ;
