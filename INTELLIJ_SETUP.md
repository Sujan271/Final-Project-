# IntelliJ IDEA Setup Guide

## Running the Pet Store Project in IntelliJ IDEA

### Prerequisites
1. IntelliJ IDEA (Ultimate or Community Edition)
2. Java 17+ installed
3. Node.js and npm installed
4. MySQL installed (or use H2 for development)

---

## Backend (Spring Boot) Setup

### Step 1: Open Backend Project
1. Open IntelliJ IDEA
2. Click **File → Open**
3. Navigate to the `backend` folder
4. Select the `backend` folder and click **OK**
5. IntelliJ will detect it as a Maven project and import it automatically

### Step 2: Configure JDK
1. Go to **File → Project Structure** (Ctrl+Alt+Shift+S)
2. Under **Project Settings → Project**
3. Set **Project SDK** to Java 17 or higher
4. Set **Project language level** to 17

### Step 3: Configure Database
1. Open `src/main/resources/application.properties`
2. Update MySQL credentials if needed:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=your_password
   ```

### Step 4: Run Spring Boot Application
**Option A: Run from Main Class**
1. Navigate to `src/main/java/com/petstore/PetStoreApplication.java`
2. Right-click on the class
3. Select **Run 'PetStoreApplication'**

**Option B: Run from Maven**
1. Open the Maven tool window (View → Tool Windows → Maven)
2. Expand `petstore-backend → Lifecycle`
3. Double-click `spring-boot:run`

**Option C: Create Run Configuration**
1. Go to **Run → Edit Configurations**
2. Click **+** → **Spring Boot**
3. Set:
   - **Name**: Pet Store Backend
   - **Main class**: `com.petstore.PetStoreApplication`
   - **Working directory**: `$MODULE_DIR$`
4. Click **OK**
5. Run using the green play button

The backend will start on `http://localhost:8080`

---

## Frontend (React) Setup

### Step 1: Install Node.js Plugin (if not installed)
1. Go to **File → Settings** (Ctrl+Alt+S)
2. **Plugins** → Search for "Node.js"
3. Install if not already installed

### Step 2: Open Frontend Project
**Option A: As a separate project**
1. Click **File → Open**
2. Navigate to the `frontend` folder
3. Select and open it

**Option B: As part of the same project (Recommended)**
1. With the backend project open, go to **File → New → Module from Existing Sources**
2. Navigate to the `frontend` folder
3. Select `package.json`
4. Choose **npm** as the package manager
5. Click **Finish**

### Step 3: Install Dependencies
1. Open the terminal in IntelliJ (Alt+F12)
2. Navigate to frontend:
   ```bash
   cd frontend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```

### Step 4: Run React Application
**Option A: Using Terminal**
1. Open terminal in IntelliJ (Alt+F12)
2. Navigate to frontend:
   ```bash
   cd frontend
   ```
3. Run:
   ```bash
   npm run dev
   ```

**Option B: Create npm Run Configuration**
1. Go to **Run → Edit Configurations**
2. Click **+** → **npm**
3. Set:
   - **Name**: Pet Store Frontend
   - **Command**: run
   - **Scripts**: dev
   - **Working directory**: `$PROJECT_DIR$/frontend`
4. Click **OK**
5. Run using the green play button

The frontend will start on `http://localhost:3000`

---

## Running Both Projects Together

### Method 1: Run Configurations
1. Create both run configurations (as described above)
2. Go to **Run → Edit Configurations**
3. Click **+** → **Compound**
4. Name it "Pet Store Full Stack"
5. Add both configurations:
   - Pet Store Backend
   - Pet Store Frontend
6. Click **OK**
7. Run the compound configuration to start both at once

### Method 2: Run Separately
1. Start the backend first (Spring Boot)
2. Then start the frontend (React)
3. Both will run simultaneously

---

## Troubleshooting

### Backend Issues
- **Maven not downloading dependencies**: Right-click on `pom.xml` → **Maven → Reload Project**
- **Port 8080 already in use**: Change port in `application.properties`:
  ```properties
  server.port=8081
  ```
- **Database connection error**: Make sure MySQL is running and credentials are correct

### Frontend Issues
- **Port 3000 already in use**: React will automatically use the next available port
- **Module not found**: Run `npm install` again
- **Proxy error**: Make sure backend is running on port 8080

---

## Useful IntelliJ Shortcuts
- **Run**: Shift+F10
- **Debug**: Shift+F9
- **Stop**: Ctrl+F2
- **Terminal**: Alt+F12
- **Project Structure**: Ctrl+Alt+Shift+S
- **Settings**: Ctrl+Alt+S

---

## Project Structure in IntelliJ
```
Final Year Project/
├── backend/              (Maven/Spring Boot project)
│   └── src/
│       └── main/
│           └── java/
│               └── com/petstore/
└── frontend/            (Node.js/React project)
    └── src/
```

Both can be opened as separate projects or as modules in the same project window.

