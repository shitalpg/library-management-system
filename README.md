# Library Management System

A full-featured library management system with JWT authentication and role-based access control.

## Features

- **Authentication**: JWT-based login and registration
- **Role-Based Access Control**: Admin and User roles
- **Book Management**: CRUD operations for books (admin only)
- **Borrow/Return**: Track book borrowing and returns
- **Categories**: Organize books by category
- **User Management**: Admin can manage users
- **Profile**: Users can view and edit their profile
- **Dashboard**: Overview with statistics

## Tech Stack

### Backend
- **FastAPI**: Python web framework
- **SQLAlchemy**: ORM for database
- **MySQL**: Database
- **JWT**: Token-based authentication
- **Bcrypt**: Password hashing

### Frontend
- **React**: UI library
- **TypeScript**: Type-safe JavaScript
- **Vite**: Build tool
- **Tailwind CSS**: Styling
- **Framer Motion**: Animations
- **Axios**: HTTP client

## Project Structure

```
library-management/
├── backend/
│   └── main.py          # FastAPI backend with all endpoints
├── src/
│   ├── api/
│   │   └── axios.ts     # Axios configuration with JWT
│   ├── context/
│   │   └── AuthContext.tsx  # Auth context provider
│   ├── pages/
│   │   ├── Login.tsx        # Login page
│   │   ├── Register.tsx     # Registration page
│   │   ├── Dashboard.tsx    # Dashboard with stats
│   │   ├── BooksPage.tsx    # Book management
│   │   ├── BorrowPage.tsx   # Borrow/Return page
│   │   ├── CategoriesPage.tsx # Category management
│   │   ├── UsersPage.tsx    # User management (admin)
│   │   └── ProfilePage.tsx  # User profile
│   ├── App.tsx          # Main app with routes
│   └── main.tsx         # React entry point
├── package.json
├── vite.config.ts
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18+)
- Python (v3.9+)
- MySQL Server

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install Python dependencies:
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

   Or manually install:
   ```bash
   pip install fastapi pydantic sqlalchemy pymysql bcrypt python-jose pyjwt passlib
   ```

3. Create the MySQL database:
   ```sql
   CREATE DATABASE library_management;
   ```

4. Update the database URL in `main.py` if needed:
   ```python
   DATABASE_URL = "mysql+pymysql://root:password@localhost:3306/library_management"
   ```

5. Start the backend server:
   ```bash
   python main.py
   ```

   The API will be available at `http://localhost:8000`

6. (Optional) Seed initial data:
   ```bash
   POST http://localhost:8000/seed
   ```

### Frontend Setup

1. Navigate to the project root:
   ```bash
   cd library-management
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:5173`

## Default Credentials

After running the seed endpoint:

- **Admin**: username: `admin`, password: `admin123`
- **User**: username: `user`, password: `user123`

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login and get JWT token

### Users
- `GET /users` - Get all users (authenticated)
- `GET /users/me` - Get current user
- `PUT /users/{id}` - Update user (admin)
- `DELETE /users/{id}` - Delete user (admin)

### Books
- `GET /books` - Get all books (authenticated)
- `POST /books` - Create book (admin only)
- `PUT /books/{id}` - Update book (admin only)
- `DELETE /books/{id}` - Delete book (admin only)
- `PATCH /books/{id}/status` - Update book status (admin only)

### Categories
- `GET /categories` - Get all categories
- `POST /categories` - Create category (admin only)
- `PUT /categories/{id}` - Update category (admin only)
- `DELETE /categories/{id}` - Delete category (admin only)

### Borrow Records
- `GET /borrow-records` - Get borrow records
- `POST /borrow` - Borrow a book
- `PUT /return/{id}` - Return a book

### Stats
- `GET /stats` - Get dashboard statistics

## Role Permissions

### Admin
- All read operations
- Create, update, delete books
- Create, update, delete categories
- Manage users (view, update, delete)
- Borrow and return books for any user

### User
- View books and categories
- View their own profile
- Borrow and return books for themselves
- View their own borrow history

## Environment Variables

### Backend
- `DATABASE_URL`: MySQL connection string
- `SECRET_KEY`: JWT secret key

### Frontend
The frontend connects to `http://localhost:8000` by default.

## License

MIT
