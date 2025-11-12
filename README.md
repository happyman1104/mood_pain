# Mood and Pain Tracker - JWT Authentication System

A comprehensive JWT authentication system for the Mood and Pain Tracker application.

## 🚀 Features

### Backend (FastAPI)
- JWT-based authentication with access and refresh tokens
- User registration and login
- Password hashing with bcrypt
- Token refresh mechanism
- Protected endpoints with JWT middleware
- Patient QR token authentication (existing functionality)

### Frontend (Next.js + Shadcn/UI)
- Login and registration pages
- JWT context for authentication state management
- Automatic token refresh
- Route protection middleware
- Responsive UI with Shadcn components
- Dashboard with user information

## 📁 Project Structure

```
mood/
├── backend/
│   ├── models/
│   │   ├── user.py           # User model for authentication
│   │   ├── patient.py        # Patient model
│   │   └── entry.py          # Entry model
│   ├── schemas/
│   │   └── user.py           # Pydantic schemas for user/auth
│   ├── routers/
│   │   └── auth.py           # Authentication endpoints
│   ├── services/
│   │   └── user_service.py   # User business logic
│   ├── utils/
│   │   └── jwt.py            # JWT utilities
│   ├── dependencies/
│   │   └── auth.py           # Authentication dependencies
│   ├── init_db.py            # Database initialization script
│   └── main.py               # FastAPI application
├── frontend/
│   ├── contexts/
│   │   └── AuthContext.tsx   # Authentication context
│   ├── app/
│   │   ├── login/page.tsx    # Login page
│   │   ├── register/page.tsx # Registration page
│   │   ├── dashboard/page.tsx# Protected dashboard
│   │   └── api.ts            # API functions
│   ├── middleware.ts         # Route protection
│   └── layout.tsx            # Root layout with AuthProvider
└── README.md
```

## 🛠️ Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 18+
- MySQL database
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv

   # Windows
   venv\Scripts\activate

   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and configure:
   ```env
   DATABASE_URL=mysql+pymysql://root:@localhost:3306/mood_and_pain
   SECRET_KEY=your-super-secret-jwt-key-change-this-in-production
   ```

5. **Initialize database**
   ```bash
   python init_db.py
   ```

   This will create tables and a default admin user:
   - Username: `admin`
   - Password: `admin`
   - Email: `admin@moodtracker.com`

6. **Start the backend server**
   ```bash
   uvicorn main:app --reload
   ```

   The API will be available at `http://localhost:8000`
   - API Documentation: `http://localhost:8000/docs`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```

   Edit `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

4. **Start the frontend development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

   The application will be available at `http://localhost:3000`

## 🔐 Authentication Endpoints

### Register New User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "newuser",
  "email": "user@example.com",
  "password": "password123",
  "full_name": "New User"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin",
  "password": "admin"
}
```

Response:
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "token_type": "bearer",
  "expires_in": 1800
}
```

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <access_token>
```

### Refresh Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

### Logout
```http
POST /api/auth/logout
Authorization: Bearer <access_token>
```

## 🎯 Usage Flow

1. **Visit the application**: Go to `http://localhost:3000`
2. **Login with default credentials**:
   - Username: `admin`
   - Password: `admin123`
3. **You'll be redirected to the dashboard** after successful login
4. **Register new users** via the registration page
5. **Access protected routes** automatically handles authentication

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Token Refresh**: Automatic token refresh for seamless user experience
- **Route Protection**: Middleware to protect authenticated routes
- **CORS Configuration**: Proper cross-origin resource sharing setup
- **Input Validation**: Pydantic schemas for request validation

## 🧪 Testing the System

1. **Test Registration**:
   - Go to `http://localhost:3000/register`
   - Create a new user account
   - Verify automatic login after registration

2. **Test Login**:
   - Go to `http://localhost:3000/login`
   - Use default credentials or new user credentials
   - Verify redirect to dashboard

3. **Test Protected Routes**:
   - Try accessing `http://localhost:3000/dashboard` without authentication
   - Should redirect to login page
   - After login, should access dashboard successfully

4. **Test Token Refresh**:
   - Stay logged in for more than 30 minutes
   - Verify seamless operation without requiring re-login

## 🚀 Deployment Considerations

1. **Environment Variables**: Ensure all sensitive data is in environment variables
2. **Database Security**: Use strong database credentials
3. **JWT Secret**: Use a strong, unique JWT secret key in production
4. **HTTPS**: Always use HTTPS in production
5. **Database Migrations**: Set up proper database migration system

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**:
   - Verify MySQL is running
   - Check DATABASE_URL in .env file
   - Ensure database exists

2. **CORS Issues**:
   - Verify frontend URL is in CORS origins list
   - Check both backend and frontend are running

3. **Token Issues**:
   - Clear browser localStorage if having token issues
   - Verify SECRET_KEY is the same on both frontend and backend

4. **Import Errors**:
   - Ensure all dependencies are installed
   - Check Python virtual environment is activated

## 📝 Next Steps

1. **Add user roles and permissions**
2. **Implement email verification**
3. **Add password reset functionality**
4. **Create user profile management**
5. **Add two-factor authentication**
6. **Implement audit logging**

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.