**DBMS Project Synopsis**

**Online Inventory Management System for Businesses**

Course Name & Code: UCS310 -- Database Management Systems

Degree & Year: B.Tech (2nd Year)

Thapar Institute of Engineering Technology, Patiala

**Group Members:**

Aaditya Kumar Yadav (Roll No: 1024170275)

Dhawal Singh Jamwal (Roll No: 1024170276)

Harshit(Roll No:

Lab Instructor Name:

Academic Year: 2025-2026

# 1. Introduction

Businesses need a proper way to keep track of their products, suppliers,
and transactions. Right now, many small shops and businesses use
notebooks, Excel sheets, or other basic methods which often lead to
mistakes and confusion. Our project is about building an Online
Inventory Management System that uses a database to handle all this
information properly.

The system we\'re designing will track products, maintain supplier
contact details, record when we buy products from suppliers, and keep a
record of sales to customers. We\'re also adding features to track
discount offers from suppliers (which helps identify good deals for bulk
buying) and a quick way to check which products are running low on
stock. The main advantage of using a DBMS instead of files or
spreadsheets is that it maintains relationships between different pieces
of data, prevents duplicate information, and makes sure everything stays
consistent even when multiple people are using it.

# 2. Problem Statement

The problem we\'re trying to solve is pretty straightforward. Most small
businesses still depend on manual methods, either physical registers or
basic spreadsheets, to manage their inventory. This creates a lot of
issues. The data gets repeated in multiple places, there\'s no way to
automatically check if someone entered wrong information, and it\'s
really hard to quickly find things like which products need restocking
or which supplier is offering the best price right now.

**Some specific problems with the current manual approach:**

-   Information about the same product or supplier gets stored multiple
    times, leading to conflicts

-   No automatic checks, you can accidentally enter a product that
    doesn\'t exist or wrong quantities

-   When suppliers offer temporary discounts, there\'s no organized way
    to track them

-   Finding out which items are low in stock requires manually checking
    each product

-   You might miss out on good deals because there\'s no system to alert
    you about discounts

-   Creating any kind of summary or report takes a lot of manual work

# 3. Objectives of the Project

Here\'s what we aim to accomplish with this project:

-   Design the database structure using ER modeling to figure out what
    entities we need and how they\'re related

-   Convert our ER diagram into actual database tables with proper keys

-   Apply normalization rules (up to 3NF) so we don\'t store the same
    data multiple times

-   Actually build the database using SQL commands (creating tables,
    inserting data, writing queries)

-   Write PL/SQL code for automated tasks like updating stock levels and
    checking for low inventory

-   Use transactions properly to make sure data stays correct even if
    something goes wrong

# 4. Scope of the Project

This project is focused on the database. We\'re concentrating on making
sure the database itself is well-designed and functional. The system
handles five main things: keeping product information, storing supplier
details, recording purchases, tracking sales, and maintaining discount
data. We\'ll also set up a VIEW that shows low-stock items
automatically.

**What the system will handle:**

-   Product Management - basic product info like name, price, current
    stock

-   Supplier Management - keeping track of who supplies what and their
    contact info

-   Purchase Tracking - when we buy stuff from suppliers, recording it
    and updating stock

-   Sales Tracking - recording customer purchases and reducing stock
    accordingly

-   Discount Management - keeping an eye on which products are on
    discount and when

-   Low Stock Monitoring - a quick way to see what needs restocking
    without checking each item

# 5. Proposed System Description

Our system uses four main tables and one additional table for discounts.
The Product table is where we store all product details including how
many we currently have in stock. The Supplier table has supplier
information. When we make a purchase, it goes into the Purchase table
and automatically increases stock. Sales work the same way - they get
recorded in the Sale table and stock decreases automatically.

The DiscountedProducts table is interesting because it tracks temporary
price reductions from suppliers. This is useful for spotting
opportunities to buy products at lower prices and resell them. Instead
of creating a separate table for low-stock items (which would duplicate
data), we\'re using a database view called LowStock_View. It\'s
basically a saved query that runs whenever you need it and shows which
products have fallen below their reorder level. This way we don\'t store
the same information twice.

**Main features:**

-   Stock levels update automatically, no manual updates needed

-   Real-time low stock checking without storing duplicate data

-   Discount tracking with start/end dates so we know when deals are
    active

-   Built-in validation through constraints, can\'t add a sale for a
    product that doesn\'t exist

-   Procedures to handle common tasks like adding purchases or
    processing sales

-   Transaction support so if something fails halfway, everything rolls
    back

# 6. Database Design

## 6.1 Entity-Relationship (ER) Diagram

**Our main entities:**

-   Product - the actual items we\'re tracking

-   Supplier - vendors we buy from

-   Purchase - records of buying products from suppliers

-   Sale - records of selling products to customers

-   DiscountedProducts - temporary discounts from suppliers

**Attributes (what information we store):**

-   Product: Product_ID, Product_Name, Description, Unit_Price,
    Stock_Quantity, Reorder_Level

-   Supplier: Supplier_ID, Supplier_Name, Contact_Person, Phone, Email,
    Address

-   Purchase: Purchase_ID, Product_ID, Supplier_ID, Quantity, Unit_Cost,
    Total_Amount, Purchase_Date

-   Sale: Sale_ID, Product_ID, Customer_Name, Quantity, Unit_Price,
    Total_Amount, Sale_Date

-   DiscountedProducts: Discount_ID, Product_ID, Supplier_ID,
    Original_Price, Discounted_Price, Discount_Percentage, Start_Date,
    End_Date,IsActive

**How they connect (relationships):**

-   One supplier can provide many different products

-   One product can be bought multiple times, so it appears in many
    purchase records

-   Same for sales, one product can be sold many times

-   A supplier can offer discounts on multiple products

-   A product might have multiple discount periods over time

## 6.2 Relational Schema

Here\'s how we\'re converting our ER diagram into actual tables:

**1. Product** (Product_ID, Product_Name, Description, Unit_Price,
Stock_Quantity, Reorder_Level)

Primary Key: Product_ID

**2. Supplier** (Supplier_ID, Supplier_Name, Contact_Person, Phone,
Email, Address)

Primary Key: Supplier_ID

**3. Purchase** (Purchase_ID, Product_ID, Supplier_ID, Quantity,
Unit_Cost, Total_Amount, Purchase_Date)

Primary Key: Purchase_ID

**4. Sale** (Sale_ID, Product_ID, Customer_Name, Quantity, Unit_Price,
Total_Amount, Sale_Date)

Primary Key: Sale_ID

**5. DiscountedProducts** (Discount_ID, Product_ID, Supplier_ID,
Original_Price, Discounted_Price, Discount_Percentage, Start_Date,
End_Date, Is_Active)

Primary Key: Discount_ID

**6. LowStock_View** (This is a view, not a real table)

This view queries the Product table in real-time to show products where
Stock_Quantity is less than Reorder_Level. We\'re using a view instead
of a separate table to avoid storing the same data twice, the view
always shows current information without any manual updates.

# 7. Normalization

To understand why we split our data into multiple tables, let\'s look at
what would happen if we didn\'t normalize properly.

**Example - Purchase table without normalization:**

If we kept everything in one table: Purchase (Purchase_ID, Product_Name,
Product_Price, Supplier_Name, Supplier_Phone, Quantity, Purchase_Date)

The problem here is obvious, every time we record a purchase, we\'d have
to write down the product name, price, supplier name, and phone number
all over again. If a supplier changes their phone number, we\'d have to
update it in every single purchase record. That\'s a lot of wasted space
and potential for errors.

**After normalizing to 3NF:**

**Product table:** Product_ID, Product_Name, Unit_Price, etc.

**Supplier table:** Supplier_ID, Supplier_Name, Phone, etc.

**Purchase table:** Purchase_ID, Product_ID, Supplier_ID, Quantity,
Purchase_Date

Now product and supplier details are stored just once. The Purchase
table only stores references (foreign keys) to them. Same logic applies
to our DiscountedProducts table, it references Product and Supplier IDs
instead of duplicating all their information.

# 8. Database Implementation

## 8.1 SQL Implementation

We\'ll be using different types of SQL commands to build and work with
our database.

**DDL (Data Definition Language) - for creating the database
structure:**

-   CREATE TABLE commands to build all our tables with proper data types

-   Adding constraints like PRIMARY KEY, FOREIGN KEY, NOT NULL, CHECK to
    validate data

-   CREATE VIEW for LowStock_View to automatically show products needing
    restock

-   ALTER TABLE if we need to modify something, and DROP for removing
    tables

**DML (Data Manipulation Language) - for working with the data:**

-   INSERT commands to add sample products, suppliers, purchases, sales,
    and discounts

-   UPDATE for changing things like stock levels, prices, or marking
    discounts as inactive

-   DELETE to remove records (with proper handling of foreign key
    constraints)

**Various SELECT queries we\'ll write:**

-   Simple queries to get product info or check current stock

-   Aggregate functions (SUM, AVG, COUNT) for calculating total sales or
    average discounts

-   GROUP BY and HAVING to group sales by product or purchases by
    supplier

-   Querying our LowStock_View to quickly see what needs restocking

-   Date-based queries using BETWEEN to find discounts active during
    specific periods

## 8.2 PL/SQL Components

PL/SQL lets us write actual programs inside the database to automate
things and handle complex logic.

**Stored Procedures (for doing actions):**

-   Add_Purchase - takes product ID, supplier ID, and quantity, then
    records the purchase and increases stock

-   Process_Sale - records a sale, checks if we have enough stock, then
    decreases the quantity

-   Add_Discount - adds a discount record with start and end dates,
    automatically calculates the discounted price from the percentage

**Functions (for calculations and returning values):**

-   Get_Product_Stock - give it a product ID, it returns how many we
    have

-   Calculate_Total_Sales - calculates revenue for a given time period

-   Check_Discount_Active - checks if a product currently has an active
    discount

**Triggers (automatic actions):**

-   After_Purchase_Insert - Happens automatically when we add a
    purchase, increases the product\'s stock

-   After_Sale_Insert - Happens when we record a sale, decreases stock
    automatically

-   Check_Low_Stock - shows an alert message whenever stock drops below
    reorder level

-   Auto_Expire_Discount - marks discounts as inactive when their end
    date passes

**Cursors (for processing multiple rows):**

-   Loop through all low-stock products to generate alerts or reorder
    lists

-   Go through active discounts to find the best deals available

**Exception Handling (dealing with errors):**

-   Catch errors when trying to sell more than we have in stock

-   Handle cases where someone tries to use a product or supplier ID
    that doesn\'t exist

-   Validate date ranges for discounts (like end date can\'t be before
    start date)

# 9. Transaction Management & Concurrency

Transactions are important because they make sure operations either
finish completely or don\'t happen at all. For example, when we process
a sale, we need to both record the sale AND update the stock. If the
stock update fails but the sale gets recorded, we\'d have wrong data.
Using COMMIT and ROLLBACK prevents this. If anything fails, everything
gets undone (rolled back). We\'ll also use SAVEPOINT in more complex
operations where we might want to undo just part of what we did.

The ACID properties ensure our database stays reliable. Atomicity means
all-or-nothing execution. Consistency means the database moves from one
valid state to another. Isolation means concurrent transactions don\'t
mess with each other. Durability means once we commit, the data stays
even if the system crashes. These properties are especially important
when dealing with operations involving discounts, since we need to make
sure prices and stock levels stay consistent.

# 10. Tools & Technologies Used

-   Database System: Oracle Database / MySQL / PostgreSQL

-   Programming: SQL for queries and table creation, PL/SQL for
    procedures and triggers

# 11. Expected Outcomes

By the end of this project, we should have:

-   A properly normalized database (following 3NF) with five tables and
    a view

-   Working SQL queries that can retrieve and combine data from multiple
    tables

-   Automatic stock updates through triggers, no manual calculations
    needed

-   A view that shows low-stock items in real-time without storing
    duplicate data

-   A system for tracking supplier discounts with dates, helping
    identify good purchasing opportunities

-   Proper data validation through constraints so wrong data can\'t be
    entered

-   Understanding of when to use tables versus views based on avoiding
    data redundancy
