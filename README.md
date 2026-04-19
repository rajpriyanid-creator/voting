# VoteSecure — Online Election Platform V1

A full-stack, secure online election platform where only pre-registered voters (from an XML electoral roll) can sign up, sign in, request elections, and cast votes.

---

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 + Vite, React Router v6, React Hook Form, Axios |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| XML Parsing | fast-xml-parser |
| Styling | Vanilla CSS (custom dark design system) |

---

## 📋 Prerequisites

- **Node.js** v18 or later
- **MongoDB** running locally on `localhost:27017`  
  Install from https://www.mongodb.com/try/download/community  
  Or use MongoDB Atlas (update `MONGODB_URI` in `.env`)

---

## 🚀 Setup Instructions

### 1. Clone / Open project
```
cd d:\FST
```

### 2. Start Backend
```bash
cd backend
npm install       # (already done)
npm run dev       # Starts on http://localhost:5000
```

The backend will auto-seed an admin account on first start:
- **Voter ID:** `ADMIN-001`
- **Password:** `Admin@1234`

### 3. Start Frontend (in a new terminal)
```bash
cd frontend
npm install       # (already done)
npm run dev       # Starts on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

---

## 🗳️ Sample Voter IDs (from voters.xml)

Use any of these Voter IDs to register:

| Voter ID | Name | Constituency |
|---|---|---|
| VTR-001 | Aarav Sharma | North Delhi |
| VTR-002 | Priya Mehta | South Delhi |
| VTR-003 | Rohan Verma | East Delhi |
| VTR-004 | Sneha Gupta | West Delhi |
| VTR-005 | Vikram Singh | Central Delhi |
| VTR-006 | Ananya Patel | North Delhi |
| VTR-007 | Rahul Kumar | South Delhi |
| VTR-008 | Divya Joshi | East Delhi |
| VTR-009 | Arjun Reddy | West Delhi |
| VTR-010 | Kavya Nair | Central Delhi |
| ... | (20 total) | |

---

## 👤 Admin Account

| Field | Value |
|---|---|
| Voter ID | ADMIN-001 |
| Email | admin@election.com |
| Password | Admin@1234 |

Change credentials in `backend/.env` before production use.

---

## 📁 Project Structure

```
FST/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── electionController.js
│   │   ├── voteController.js
│   │   ├── requestController.js
│   │   ├── adminController.js
│   │   └── notificationController.js
│   ├── data/voters.xml          ← Electoral roll
│   ├── middleware/
│   │   ├── auth.js              ← JWT verification
│   │   ├── authorize.js         ← Role-based access
│   │   └── validate.js          ← Input validation
│   ├── models/
│   │   ├── User.js
│   │   ├── Election.js
│   │   ├── ElectionRequest.js
│   │   ├── Vote.js
│   │   ├── Notification.js
│   │   └── AuditLog.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── elections.js
│   │   ├── votes.js
│   │   ├── requests.js
│   │   ├── admin.js
│   │   └── notifications.js
│   ├── scripts/seedAdmin.js
│   ├── utils/xmlParser.js
│   ├── .env
│   └── server.js
│
└── frontend/
    └── src/
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── routes/ProtectedRoute.jsx
        ├── components/
        │   ├── AppLayout.jsx
        │   ├── Sidebar.jsx
        │   ├── Navbar.jsx
        │   ├── ElectionCard.jsx
        │   ├── StatusBadge.jsx
        │   └── Loader.jsx
        ├── pages/
        │   ├── HomePage.jsx
        │   ├── SignUpPage.jsx
        │   ├── SignInPage.jsx
        │   ├── VoterDashboard.jsx
        │   ├── ElectionListPage.jsx
        │   ├── ElectionDetailPage.jsx
        │   ├── VotePage.jsx
        │   ├── ElectionRequestPage.jsx
        │   ├── ProfilePage.jsx
        │   ├── AdminDashboard.jsx
        │   ├── AdminElectionsPage.jsx
        │   ├── AdminRequestsPage.jsx
        │   ├── AdminUsersPage.jsx
        │   ├── NotAuthorizedPage.jsx
        │   └── NotFoundPage.jsx
        └── styles/global.css
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/verify-voter | Public | Look up voter in XML |
| POST | /api/auth/register | Public | Register new voter |
| POST | /api/auth/login | Public | Login and get JWT |
| GET | /api/auth/me | Auth | Get current user |

### Elections
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/elections | Auth | List all elections |
| GET | /api/elections/:id | Auth | Election details + vote status |
| POST | /api/elections | Admin | Create election |
| PUT | /api/elections/:id | Admin | Update election |
| DELETE | /api/elections/:id | Admin | Delete election |

### Votes
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/votes | Voter | Cast a vote |
| GET | /api/votes/my | Auth | My voting history |
| GET | /api/votes/check/:electionId | Auth | Check if voted |

### Requests
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/requests | Voter | Submit election request |
| GET | /api/requests/my | Voter | My requests |
| GET | /api/requests | Admin | All requests |
| PUT | /api/requests/:id/review | Admin | Approve or reject |

### Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/admin/stats | Admin | Dashboard stats |
| GET | /api/admin/users | Admin | All voters |
| PUT | /api/admin/users/:id/toggle | Admin | Activate/deactivate |
| GET | /api/admin/audit-logs | Admin | Audit logs |

---

## 🗺️ Pages

| Page | Path | Access |
|---|---|---|
| Home | / | Public |
| Sign Up | /signup | Guest |
| Sign In | /signin | Guest |
| Voter Dashboard | /dashboard | Voter |
| Elections | /elections | Voter |
| Election Detail | /elections/:id | Voter |
| Vote | /elections/:id/vote | Voter |
| Request Election | /request | Voter |
| Profile | /profile | Voter |
| Admin Dashboard | /admin | Admin |
| Admin Elections | /admin/elections | Admin |
| Admin Requests | /admin/requests | Admin |
| Admin Users | /admin/users | Admin |
| Not Authorized | /unauthorized | Public |
| 404 | * | Public |

---

## 🔒 Security Features

- JWT authentication with 7-day token expiry
- Passwords hashed with bcrypt (12 salt rounds)
- Role-based access control (voter / admin)
- Duplicate vote prevention via MongoDB compound unique index
- Date-gated voting (cannot vote before start or after end date)
- Full audit logging for all significant actions
- Express-validator input sanitization
- Voter ID verified against XML electoral roll (cannot register fake IDs)

---

## 📝 Adding More Voters to the Electoral Roll

Edit `backend/data/voters.xml` and add a new `<voter>` block:

```xml
<voter>
  <voterId>VTR-021</voterId>
  <firstName>New</firstName>
  <lastName>Voter</lastName>
  <email>new.voter@example.com</email>
  <dob>1995-06-15</dob>
  <gender>Male</gender>
  <constituency>North Delhi</constituency>
  <address>123, New Address, Delhi</address>
  <phone>9999999999</phone>
</voter>
```

The XML is loaded on-demand, so no restart needed.

---

## ⚠️ Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/election_platform
JWT_SECRET=your-super-secret-key-change-in-production
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@election.com
ADMIN_PASSWORD=Admin@1234
NODE_ENV=development
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
```
