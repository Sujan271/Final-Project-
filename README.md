# Pet Store E-commerce Application

A full-stack e-commerce application for a pet store built with React (frontend) and Spring Boot (backend).

## Project Structure

```
Final Year Project/
├── backend/                 # Spring Boot Backend
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/petstore/
│   │   │   │   ├── config/         # Configuration classes
│   │   │   │   ├── controller/     # REST Controllers
│   │   │   │   ├── model/          # Entity models
│   │   │   │   ├── repository/     # JPA Repositories
│   │   │   │   ├── service/        # Business logic
│   │   │   │   └── PetStoreApplication.java
│   │   │   └── resources/
│   │   │       └── application.properties
│   │   └── test/
│   └── pom.xml
│
└── frontend/               # React Frontend
    ├── public/
    ├── src/
    │   ├── components/    # React components
    │   ├── pages/         # Page components
    │   ├── services/      # API services
    │   ├── App.js
    │   └── index.js
    └── package.json
```

## Prerequisites

- **Java 17** or higher
- **Maven 3.6+**
- **Node.js 16+** and **npm**
- **MySQL 8.0+** (or use H2 for development)

## Backend Setup (Spring Boot)

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Configure Database:**
   - Open `src/main/resources/application.properties`
   - Update MySQL connection details if needed:
     ```properties
     spring.datasource.username=root
     spring.datasource.password=your_password
     ```

3. **Create MySQL Database:**
   ```sql
   CREATE DATABASE petstore_db;
   ```
   Or the application will create it automatically if `createDatabaseIfNotExist=true` is set.

4. **Build and Run:**
   ```bash
   # Using Maven
   mvn clean install
   mvn spring-boot:run
   ```
   
   The backend will start on `http://localhost:8080`

## Frontend Setup (React)

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```
   
   The frontend will start on `http://localhost:3000`

## API Endpoints

### Products
- `GET /api/products` - Get all products
- `GET /api/products/{id}` - Get product by ID
- `GET /api/products/category/{category}` - Get products by category
- `GET /api/products/search?keyword={keyword}` - Search products
- `POST /api/products` - Create a new product
- `PUT /api/products/{id}` - Update a product
- `DELETE /api/products/{id}` - Delete a product (soft delete)

## Features

### Backend
- RESTful API with Spring Boot
- JPA/Hibernate for database operations
- MySQL database integration
- CORS configuration for frontend communication
- Product management (CRUD operations)
- Category-based filtering
- Product search functionality

### Frontend
- React Router for navigation
- Product listing with category filters
- Product search
- Product detail page
- Shopping cart (localStorage-based)
- Responsive design
- Modern UI with CSS

## Development Notes

- The cart functionality uses browser localStorage
- Product images use placeholder URLs - you can update them in the database
- CORS is configured to allow requests from `http://localhost:3000`
- The backend uses soft delete (sets `active` to false) instead of hard delete

## Next Steps

To enhance the application, consider adding:
- User authentication and authorization
- Order management system
- Payment integration
- Product image upload
- Admin panel
- User reviews and ratings
- Wishlist functionality
- Email notifications

## Technologies Used

### Backend
- Spring Boot 3.2.0
- Spring Data JPA
- MySQL
- Maven
- Lombok

### Frontend
- React 18.2.0
- React Router DOM 6.20.0
- Axios
- CSS3

## License

This project is for educational purposes.

