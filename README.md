# Battery Management System API

This project is a **Node.js Express REST API** for managing and monitoring battery data. It uses SQLite for data storage and supports user authentication with JWT tokens.

---

## Features

- **User Authentication:** Secure login with username and password (JWT-based).
- **Battery Data Management:** Add and retrieve battery readings (voltage, current, temperature, time).
- **Protected Endpoints:** All battery data endpoints require a valid JWT token.
- **Flexible Queries:** Fetch battery data by ID, by field, or within a time range.

---

## Database Schema

- **users**
  - `id` (INTEGER, Primary Key)
  - `username` (TEXT)
  - `password` (TEXT, hashed)

- **battery_data**
  - `id` (INTEGER, Primary Key)
  - `battery_id` (INTEGER)
  - `voltage` (REAL)
  - `current` (REAL)
  - `temperature` (REAL)
  - `time` (TEXT)

---

## API Endpoints

### 1. User Login

```
POST /login
Content-Type: application/json

{
  "username": "username",
  "password": "password"
}
```
- Returns a JWT token on successful authentication.

---

### 2. Add Battery Data

```
POST /api/battery/data
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "battery_id": "1001",
  "current": 15.2,
  "voltage": 48.7,
  "temperature": 35.5,
  "time": "2024-08-19T10:00:00Z"
}
```

---

### 3. Get All Data for a Battery

```
GET /api/battery/:id
Authorization: Bearer <JWT_TOKEN>
```

---

### 4. Get Specific Field for a Battery

```
GET /api/battery/:id/:field
Authorization: Bearer <JWT_TOKEN>
```
- Example: `/api/battery/2/voltage`

---

### 5. Get Field Data for a Battery in a Time Range

```
GET /api/battery/:id/:field?start=<start>&end=<end>
Authorization: Bearer <JWT_TOKEN>
```
- Example: `/api/battery/2/time?start=2025-08-10&end=2025-08-20`

---

## How to Run

1. **Install dependencies:**
   ```
   npm install
   ```

2. **Start the server:**
   ```
   node app.js
   ```

3. **Test the API:**  
   Use the provided `app.http` file with the [REST Client extension](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) in VS Code, or use Postman/cURL.

---

## Notes

- Ensure you have `batteryManagement.db` in the project directory.
- The JWT secret is hardcoded for demo purposes; change it for production.
- Passwords are stored hashed using bcrypt.
