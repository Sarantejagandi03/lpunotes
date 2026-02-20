# LPU Notes - Complete Setup & Testing Guide

## ✅ Implementation Complete!

All features have been successfully implemented:
- ✅ JWT Authentication
- ✅ Flash Messages & Notifications
- ✅ Session-based Authentication
- ✅ User-specific Notes
- ✅ Password Hashing with bcryptjs
- ✅ API Routes with JWT Protection
- ✅ Web Routes with Session Protection

---

## 📦 Dependencies Installed

```
bcryptjs@^2.4.3
connect-flash@^0.1.1
dotenv@^16.0.0
ejs@^4.0.1
express@^5.2.1
express-session@^1.17.3
jsonwebtoken@^9.0.2
mongoose@^7.0.0
multer@^2.0.2
nodemon@^3.1.11
```

---

## 🚀 Getting Started

### 1. Prerequisites

Make sure you have:
- **Node.js** (v14 or higher) - Download from [nodejs.org](https://nodejs.org)
- **MongoDB** - Either:
  - Local installation: Download from [mongodb.com](https://www.mongodb.com/try/download/community)
  - MongoDB Atlas (Cloud): [atlas.mongodb.com](https://www.mongodb.com/cloud/atlas)

### 2. Verify MongoDB Connection

**Option A: Local MongoDB**

```bash
# Start MongoDB service (Windows)
net start MongoDB

# Or if installed with MongoDB Community Edition
mongod
```

**Option B: MongoDB Atlas (Cloud)**

1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get connection string and update `.env`

### 3. Update .env File

```env
MONGO_URI=mongodb://localhost:27017/lpunotes
PORT=3000
SESSION_SECRET=your-session-secret-key-change-in-production
JWT_SECRET=your-jwt-secret-key-change-in-production
```

For MongoDB Atlas:
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/lpunotes
PORT=3000
SESSION_SECRET=your-session-secret-key-change-in-production
JWT_SECRET=your-jwt-secret-key-change-in-production
```

### 4. Start the Server

```bash
# Production mode
npm start

# Development mode (with auto-reload)
npm run dev
```

**Expected Output:**
```
Server running on port 3000
MongoDB connected
```

---

## 🧪 Testing the Application

### A. Web Interface Testing (Session-based)

#### 1. Sign Up
1. Go to `http://localhost:3000/signup`
2. Fill in details:
   - Name: `Test User`
   - Email: `test@example.com`
   - Password: `password123`
   - Confirm Password: `password123`
3. Click "Create Account"
4. Should see success message: "Welcome Test User! Your account has been created."
5. Automatically redirected to dashboard

#### 2. Login/Logout
1. Go to `http://localhost:3000/logout` (if already logged in)
2. Go to `http://localhost:3000/login`
3. Enter credentials from signup
4. Click "Sign In"
5. Should see: "Welcome back, Test User!"
6. Click "Logout" button
7. Should see: "Goodbye, Test User!"

#### 3. Create/Edit/Delete Notes
1. After login, go to `http://localhost:3000/`
2. **Create Note:**
   - Title: `My First Note`
   - Content: `This is my note content`
   - Click "Add Note"
   - See success: "Note created successfully!"

3. **Edit Note:**
   - Click "Edit" button on any note
   - Modify content
   - Click "Update Note"
   - See success: "Note updated successfully!"

4. **Delete Note:**
   - Click "Delete" button
   - Confirm deletion
   - See success: "Note deleted successfully!"

---

### B. API Testing (JWT Authentication)

Use **Postman** (recommended) or **cURL** for testing:

#### 1. Sign Up (API)

**Postman:**
- Method: `POST`
- URL: `http://localhost:3000/api/auth/signup`
- Headers: `Content-Type: application/json`
- Body (JSON):
```json
{
  "name": "API User",
  "email": "apiuser@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "API User",
    "email": "apiuser@example.com",
    "password": "password123",
    "confirmPassword": "password123"
  }'
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "65f8a1b2c3d4e5f6g7h8i9j0",
    "name": "API User",
    "email": "apiuser@example.com"
  }
}
```

#### 2. Login (API)

**Postman:**
- Method: `POST`
- URL: `http://localhost:3000/api/auth/login`
- Headers: `Content-Type: application/json`
- Body:
```json
{
  "email": "apiuser@example.com",
  "password": "password123"
}
```

**Save the token** for next requests!

#### 3. Create Note (API)

**Postman:**
- Method: `POST`
- URL: `http://localhost:3000/api/notes`
- Headers:
  - `Content-Type: application/json`
  - `Authorization: Bearer <your_jwt_token>`
- Body:
```json
{
  "title": "API Note",
  "content": "This note was created via API"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/api/notes \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "API Note",
    "content": "This note was created via API"
  }'
```

#### 4. Get All Notes (API)

**Postman:**
- Method: `GET`
- URL: `http://localhost:3000/api/notes`
- Headers: `Authorization: Bearer <your_jwt_token>`

#### 5. Get Single Note (API)

**Postman:**
- Method: `GET`
- URL: `http://localhost:3000/api/notes/65f8a1b2c3d4e5f6g7h8i9j0`
- Headers: `Authorization: Bearer <your_jwt_token>`

#### 6. Update Note (API)

**Postman:**
- Method: `PUT`
- URL: `http://localhost:3000/api/notes/65f8a1b2c3d4e5f6g7h8i9j0`
- Headers: `Authorization: Bearer <your_jwt_token>`
- Body:
```json
{
  "title": "Updated Title",
  "content": "Updated content"
}
```

#### 7. Delete Note (API)

**Postman:**
- Method: `DELETE`
- URL: `http://localhost:3000/api/notes/65f8a1b2c3d4e5f6g7h8i9j0`
- Headers: `Authorization: Bearer <your_jwt_token>`

---

## 📋 All Available Routes

### Authentication Routes (Session)
- `GET /signup` - Signup page
- `POST /signup` - Register user
- `GET /login` - Login page
- `POST /login` - Login user
- `GET /logout` - Logout user

### Authentication Routes (JWT API)
- `POST /api/auth/signup` - Register & get token
- `POST /api/auth/login` - Login & get token
- `GET /api/auth/me` - Get current user (requires JWT)

### Notes Routes (Session)
- `GET /` - Dashboard (requires authentication)
- `POST /notes` - Create note (requires authentication)
- `GET /get-notes` - Get all notes (requires authentication)
- `PUT /notes/:id` - Update note (requires authentication)
- `PATCH /notes/:id` - Partial update (requires authentication)
- `DELETE /delete-notes/:id` - Delete note (requires authentication)

### Notes Routes (JWT API)
- `POST /api/notes` - Create note (requires JWT)
- `GET /api/notes` - Get user's notes (requires JWT)
- `GET /api/notes/:id` - Get single note (requires JWT)
- `PUT /api/notes/:id` - Update note (requires JWT)
- `PATCH /api/notes/:id` - Partial update (requires JWT)
- `DELETE /api/notes/:id` - Delete note (requires JWT)

---

## ⚠️ Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| "MongoDB connection error" | Start MongoDB service or check MONGO_URI in .env |
| "Cannot find module" | Run `npm install` to install dependencies |
| "Cannot POST /api/notes" | Missing or invalid JWT token in Authorization header |
| Port already in use | Change PORT in .env or stop other services using port 3000 |
| Flash messages not showing | Clear browser cache or use incognito mode |
| CORS errors (when using external frontend) | Add CORS middleware to server.js |

---

## 🔐 Security Checklist

Before production deployment:

- [ ] Change SESSION_SECRET in .env
- [ ] Change JWT_SECRET in .env
- [ ] Use environment-specific secrets
- [ ] Enable HTTPS (set cookie secure: true)
- [ ] Use MongoDB Atlas instead of local MongoDB
- [ ] Add rate limiting
- [ ] Add input validation
- [ ] Add CORS if using separate frontend
- [ ] Use environment variables for sensitive data
- [ ] Keep dependencies updated

---

## 📚 Documentation Files

- [JWT_AUTHENTICATION.md](JWT_AUTHENTICATION.md) - Detailed JWT implementation guide
- [FLASH_MESSAGES.md](FLASH_MESSAGES.md) - Flash messages guide with examples
- [package.json](package.json) - Project dependencies
- [server.js](server.js) - Main server file
- [models/user.js](models/user.js) - User schema with JWT methods
- [models/note.js](models/note.js) - Note schema with user reference
- [middleware/auth.js](middleware/auth.js) - Authentication middleware

---

## 🎯 Next Recommended Steps

1. ✅ **Test all features** following the testing guide above
2. **Customize messages** in authentication routes
3. **Add email verification** for sign-ups
4. **Implement password reset** functionality
5. **Add refresh tokens** for better security
6. **Create admin dashboard** for user management
7. **Add sharing notes** feature (share with other users)
8. **Implement note categories/tags** for organization
9. **Add search functionality**
10. **Deploy to production** (Heroku, AWS, Digital Ocean, etc.)

---

## 📞 Support

For issues or questions:
1. Check documentation files
2. Review error messages carefully
3. Check MongoDB connection
4. Verify all environment variables are set
5. Check browser console for frontend errors

---

## 🎉 Congratulations!

Your Notes application now has:
- User authentication (Session + JWT)
- Flash notifications with beautiful UI
- Protected routes and API endpoints
- MongoDB database integration
- File attachments support
- Full CRUD operations
- Production-ready structure

Happy coding! 🚀
