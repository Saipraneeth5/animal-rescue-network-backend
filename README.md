# 🐾 Animal Rescue Network — Backend

A production-ready Node.js + Express + MongoDB backend for a real-time animal rescue coordination platform.

---

## 🚀 Quick Start

```bash
cd server
npm install
cp .env.example .env   # Fill in your secrets
npm run dev
```

---

## 📁 Project Structure

```
server/
├── config/
│   ├── db.js                  # MongoDB connection
│   └── cloudinary.js          # Cloudinary + Multer setup
├── controllers/
│   ├── auth.controller.js
│   ├── case.controller.js
│   ├── volunteer.controller.js
│   ├── hospital.controller.js
│   ├── donation.controller.js
│   ├── admin.controller.js
│   └── notification.controller.js
├── models/
│   ├── User.js                # Roles: USER, VOLUNTEER, ADMIN, HOSPITAL
│   ├── Case.js                # GeoJSON location + status lifecycle
│   ├── Hospital.js            # GeoJSON location + 2dsphere index
│   ├── Donation.js            # Manual donation + admin verification
│   ├── Notification.js        # Persisted notifications
│   └── Feedback.js
├── routes/
│   ├── auth.routes.js
│   ├── case.routes.js
│   ├── volunteer.routes.js
│   ├── hospital.routes.js
│   ├── donation.routes.js
│   ├── admin.routes.js
│   └── notification.routes.js
├── middlewares/
│   ├── auth.js                # JWT protect + restrictTo(roles)
│   └── validate.js            # express-validator error handler
├── services/
│   ├── auth.service.js
│   ├── case.service.js        # Core geo logic + volunteer notification
│   ├── volunteer.service.js
│   ├── hospital.service.js    # $near query for top 3 hospitals
│   ├── donation.service.js
│   ├── admin.service.js
│   └── notification.service.js
├── utils/
│   ├── jwt.js                 # Token generation + httpOnly cookie
│   ├── apiResponse.js         # Standardised success/error responses
│   └── errorHandler.js        # AppError class + global handler
├── sockets/
│   └── socket.handler.js      # Socket.io auth + event handlers
├── jobs/
│   └── autoAssign.job.js      # 60-second auto-assignment timer
├── validations/
│   ├── auth.validation.js
│   ├── case.validation.js
│   └── donation.validation.js
├── app.js                     # Express app + middleware + routes
└── server.js                  # HTTP server + Socket.io bootstrap
```

---

## 🌐 API Reference

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register user |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/auth/logout` | Auth | Logout (clears cookie) |
| GET | `/api/auth/me` | Auth | Get current user |
| PATCH | `/api/auth/location` | Auth (Volunteer) | Update GPS location |

### Cases
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/cases` | Auth | Report new case (multipart/form-data) |
| GET | `/api/cases` | Auth | List cases (filtered by role) |
| GET | `/api/cases/:id` | Auth | Get single case |
| PUT | `/api/cases/:id/status` | Volunteer/Admin | Update case status |

### Volunteer
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/volunteer/accept/:caseId` | Volunteer | Accept a case |
| POST | `/api/volunteer/reject/:caseId` | Volunteer | Reject a case |

### Hospitals
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/hospitals` | Public | List all hospitals |
| GET | `/api/hospitals/nearest?lat=&lng=` | Auth | Top 3 nearest hospitals |
| POST | `/api/hospitals` | Admin | Create hospital |

### Donations
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/donations` | Public | Submit donation (multipart) |

### Admin
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/stats` | Admin | Dashboard stats |
| GET | `/api/admin/users` | Admin | List all users |
| PATCH | `/api/admin/users/:id/toggle` | Admin | Ban/unban user |
| GET | `/api/admin/donations` | Admin | List donations |
| PUT | `/api/admin/donations/:id` | Admin | Verify/reject donation |

### Notifications
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/notifications` | Auth | Get my notifications |
| PATCH | `/api/notifications/:id/read` | Auth | Mark one as read |
| PATCH | `/api/notifications/read-all` | Auth | Mark all as read |

---

## ⚡ Socket.io Events

### Client → Server
| Event | Payload | Description |
|-------|---------|-------------|
| `update_location` | `{ longitude, latitude }` | Volunteer updates GPS |
| `set_availability` | `{ isAvailable }` | Volunteer toggles availability |
| `join_case` | `caseId` | Join case-specific room |
| `leave_case` | `caseId` | Leave case room |

### Server → Client
| Event | Payload | Description |
|-------|---------|-------------|
| `new_case` | `{ caseId, title, emergencyLevel, ... }` | Notifies nearby volunteers |
| `case_assigned` | `{ caseId, volunteerId, autoAssigned }` | Case has been assigned |
| `status_updated` | `{ caseId, status }` | Case status changed |
| `notification` | `{ type, title, message, data }` | Personal notification |
| `availability_updated` | `{ isAvailable }` | Confirmation to volunteer |

---

## 🔄 Case Status Flow

```
REPORTED → ASSIGNED → ON_THE_WAY → RESCUED → CLOSED
```

- **REPORTED** → case submitted, volunteers notified
- **ASSIGNED** → volunteer accepted (manually or auto after 60s)
- **ON_THE_WAY** → volunteer is en route
- **RESCUED** → animal has been rescued
- **CLOSED** → case fully resolved

---

## 🗺️ Geo Query Details

- All location fields use **GeoJSON Point** format: `[longitude, latitude]`
- `User.location` and `Hospital.location` have **2dsphere** indexes
- Volunteer search radius: **10 km** (configurable in `case.service.js`)
- Hospital search radius: **50 km** (configurable in `hospital.service.js`)
- Auto-assign fallback radius: **20 km** (configurable in `autoAssign.job.js`)

---

## 🔐 Environment Variables

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/animal-rescue-network
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:3000
COOKIE_EXPIRE=7
```

---

## 🏗️ Architecture

```
Request
  └── Route
        └── Middleware (auth, validation)
              └── Controller  ← thin, only handles HTTP
                    └── Service  ← all business logic lives here
                          └── Model  ← Mongoose schema + queries
```
