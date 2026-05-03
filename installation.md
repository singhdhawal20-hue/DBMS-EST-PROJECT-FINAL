# Installation Guide: Online Inventory Management System

This guide provides step-by-step instructions to set up and run the Inventory Management System on a **Windows** machine using **localhost**.

> **Note:** This version features a **Modern Light Theme** (White-Yellow-Red palette) with 'Inter' and 'Plus Jakarta Sans' fonts for an improved user experience.

---

## 1. Prerequisites

Before starting, ensure the following software is installed on your Windows machine:

### A. Node.js
- **Download**: [nodejs.org](https://nodejs.org/)
- **Version**: Recommended 18.x or higher (LTS).
- **Verification**: Open Command Prompt (`cmd`) or PowerShell and type:
  ```bash
  node -v
  npm -v
  ```

### B. MySQL Server
- **Download**: [MySQL Community Server](https://dev.mysql.com/downloads/mysql/) or install via [XAMPP](https://www.apachefriends.org/index.html).
- **Setup**: Note down your MySQL **root password** during installation.
- **Verification**: Ensure the MySQL service is running in your Windows Services or XAMPP Control Panel.

### C. Visual Studio Code (Optional)
- A highly recommended code editor for managing the project files.

---

## 2. Project Setup

1. **Extract Project Files**:
   Unzip the `project_2_updated.zip` file. Ensure you have the `project_2` folder on your machine.

2. **Open Terminal**:
   Open a terminal (CMD, PowerShell, or Git Bash) and navigate to the backend directory:
   ```bash
   cd path\to\project_2\backend
   ```

3. **Install Dependencies**:
   Run the following command to install the required Node.js packages (Express, MySQL2, CORS, etc.):
   ```bash
   npm install
   ```

---

## 3. Configuration

1. **Environment Variables**:
   Open the `.env` file located in `project_2/backend/` with Notepad or VS Code.
   
2. **Update Database Credentials**:
   Adjust the values to match your local MySQL setup:
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASS=Your_MySQL_Password_Here  <-- Change this
   DB_NAME=inventory_db
   ```

---

## 4. Database Initialization

The project includes an automated script to create the database, tables, procedures, triggers, and sample data.

1. **Run Initialization Script**:
   In your terminal (inside the `backend` folder), run:
   ```bash
   npm run init-db
   ```
   - *This will execute all SQL scripts found in the `../database/` folder.*
   - *If successful, you will see: `✨ DATABASE INITIALIZED SUCCESSFULLY`.*

---

## 5. Running the Application

1. **Start the Server**:
   In the same terminal, run:
   ```bash
   npm start
   ```
   - You should see: `🚀 APP STARTED: http://localhost:3000` and `✅ DATABASE CONNECTED`.

2. **Access the Interface**:
   Open your web browser (Chrome, Edge, Firefox) and navigate to:
   [http://localhost:3000](http://localhost:3000)

---

## 6. Troubleshooting (Common Windows Issues)

- **Port 3000 is occupied**: If the server fails to start because the port is in use, change the `PORT` value in the `.env` file to `3001` or `5000`.
- **MySQL Connection Denied**: Double-check your `DB_PASS` in the `.env` file. Ensure the MySQL service is actually running.
- **Scripts not running**: Ensure you are running the commands from the `project_2/backend` directory, not the root directory.
