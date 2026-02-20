# LPU Notes - JWT Authentication Implementation

This project now includes JWT (JSON Web Token) authentication alongside the existing session-based authentication.

## Features

✅ **Session-based Authentication** - For traditional web applications using EJS templates  
✅ **JWT Authentication** - For API clients, mobile apps, and SPA frontends  
✅ **Password Hashing** - Using bcryptjs for secure password storage  
✅ **User-specific Notes** - Notes are now linked to users via userId  
✅ **Token Expiration** - JWT tokens expire after 7 days  

## Environment Setup

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update `.env` with your configuration:
```env
MONGO_URI=mongodb://localhost:27017/lpunotes
PORT=3000
SESSION_SECRET=your-session-secret-key-change-in-production
JWT_SECRET=your-jwt-secret-key-change-in-production
```

## Installation

```bash
npm install
npm install jsonwebtoken
```

## API Endpoints

### Authentication Routes

#### Sign Up (API)
```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "65f8a1b2c3d4e5f6g7h8i9j0",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Login (API)
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "65f8a1b2c3d4e5f6g7h8i9j0",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <your_jwt_token>
```

### Notes Routes (JWT Protected)

#### Create Note
```http
POST /api/notes
Authorization: Bearer <your_jwt_token>
Content-Type: application/json

{
  "title": "My Note",
  "content": "This is my note content",
  "fileName": "optional.txt",
  "fileData": "base64-encoded-file-data"
}
```

#### Get All Notes
```http
GET /api/notes
Authorization: Bearer <your_jwt_token>
```

#### Get Single Note
```http
GET /api/notes/:noteId
Authorization: Bearer <your_jwt_token>
```

#### Update Note (Full)
```http
PUT /api/notes/:noteId
Authorization: Bearer <your_jwt_token>
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content"
}
```

#### Update Note (Partial)
```http
PATCH /api/notes/:noteId
Authorization: Bearer <your_jwt_token>
Content-Type: application/json

{
  "title": "Updated Title"
}
```

#### Delete Note
```http
DELETE /api/notes/:noteId
Authorization: Bearer <your_jwt_token>
```

## JWT Token Format

JWT tokens are composed of three parts separated by dots:
```
header.payload.signature
```

**Header:**
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Payload:**
```json
{
  "userId": "65f8a1b2c3d4e5f6g7h8i9j0",
  "email": "john@example.com",
  "iat": 1710889234,
  "exp": 1711494034
}
```

**Signature:** HMAC-SHA256 hash of header and payload

## Using JWT Tokens

### 1. With Fetch API (JavaScript)
```javascript
const token = localStorage.getItem('authToken');

fetch('http://localhost:3000/api/notes', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
})
.then(res => res.json())
.then(data => console.log(data));
```

### 2. With Axios
```javascript
import axios from 'axios';

const token = localStorage.getItem('authToken');
const api = axios.create({
  baseURL: 'http://localhost:3000',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

api.get('/api/notes').then(res => console.log(res.data));
```

### 3. With cURL
```bash
curl -H "Authorization: Bearer YOUR_JWT_TOKEN" http://localhost:3000/api/notes
```

## Security Best Practices

1. **Never expose JWT Secret** - Keep `JWT_SECRET` safe and change it in production
2. **Use HTTPS in Production** - Always use HTTPS to prevent token interception
3. **Store tokens securely** 
   - Web: Use httpOnly cookies (automatic verification)
   - Mobile/SPA: Use secure storage (localStorage as last resort)
4. **Token Expiration** - Tokens expire after 7 days by default
5. **Refresh Tokens** - Consider implementing refresh tokens for long-lived sessions
6. **Validate on Backend** - Always verify tokens on the server side

## Models

### User Schema
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  createdAt: Date,
  updatedAt: Date
}
```

### Note Schema
```javascript
{
  userId: ObjectId (Reference to User),
  title: String,
  content: String,
  fileName: String,
  fileData: String,
  createdAt: Date,
  updatedAt: Date
}
```

## File Structure

```
lpunotes/
├── middleware/
│   └── auth.js           # JWT and session authentication middleware
├── models/
│   ├── user.js          # User model with JWT generation method
│   └── note.js          # Note model with userId reference
├── views/
│   ├── index.ejs
│   ├── login.ejs
│   └── signup.ejs
├── .env.example         # Environment variables template
├── server.js            # Main server with JWT and session routes
└── package.json
```

## Testing with Postman

1. **Sign Up:**
   - POST `http://localhost:3000/api/auth/signup`
   - Body (JSON): `{ "name": "Test", "email": "test@test.com", "password": "123456", "confirmPassword": "123456" }`
   - Copy the `token` from response

2. **Create Note:**
   - POST `http://localhost:3000/api/notes`
   - Headers: `Authorization: Bearer <your_token>`
   - Body (JSON): `{ "title": "Test Note", "content": "Test content" }`

3. **Get Notes:**
   - GET `http://localhost:3000/api/notes`
   - Headers: `Authorization: Bearer <your_token>`

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "No token provided" | Add `Authorization: Bearer <token>` header |
| "Invalid token" | Token may be expired or malformed |
| "Token has expired" | Request a new token by logging in again |
| "MongoDB connection error" | Check MONGO_URI in .env |
| NullPointerException on JWT_SECRET | Set JWT_SECRET in .env file |

## Next Steps

1. Start the server: `npm run dev`
2. Test API endpoints with Postman or your frontend
3. Update frontend to use `/api/auth/*` endpoints for authentication
4. Store JWT token in localStorage or secure cookies
5. Include token in all API requests

## Migration from Session to JWT

If you want to use **only JWT** authentication (remove sessions):

1. Remove `express-session` dependency
2. Remove session middleware from `server.js`
3. Remove EJS view routes (`/signup`, `/login`, `/`)
4. Use only `/api/*` endpoints

Alternatively, keep both for flexibility - serve web pages with sessions and APIs with JWT.

