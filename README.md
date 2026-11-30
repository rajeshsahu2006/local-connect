# Local Connect

Local Connect is a local service marketplace where customers can find nearby professionals such as electricians, plumbers, carpenters, mechanics, painters, cleaners and AC repair technicians, compare their prices and ratings, and book them online.

Providers get their own dashboard to manage their profile, services and booking requests.

## Features

**For customers**
- Register and log in
- Search providers by service, category and area, and sort by rating or price
- View provider profiles with services, prices, experience and reviews
- Book a service with date, time and address
- Cancel bookings and see booking history
- Rate and review a provider after a completed job
- Dashboard with booking summary

**For providers**
- Register as a provider and create a business profile
- Add, edit and remove services with prices
- See booking requests with customer name, phone and address
- Accept, reject, complete or cancel bookings
- See reviews and the average rating

**General**
- Role-based access (customer and provider pages are separate)
- Responsive design for mobile and desktop
- Loading states, form validation and clear error messages

## Tech Stack

| Part | Technology |
|---|---|
| Frontend | React (Vite), React Router DOM, Axios, Lucide React, CSS |
| Backend | Node.js, Express.js, REST APIs |
| Authentication | JWT, bcryptjs |
| Database | MongoDB, Mongoose |
| Tools | VS Code, MongoDB Compass, Postman, Git and GitHub |

## Project Structure

```
local-connect/
├── README.md
├── API_DOCUMENTATION.md
├── backend/
│   ├── config/          database connection and shared constants
│   ├── controllers/     auth, services, providers, bookings, reviews
│   ├── middleware/      auth (JWT and roles) and error handling
│   ├── models/          User, Provider, Service, Booking, Review
│   ├── routes/          API routes
│   ├── utils/           small helper functions
│   ├── seed.js          adds sample data to the database
│   ├── server.js
│   └── .env.example
└── frontend/
    └── src/
        ├── components/  Navbar, Footer, cards, forms and other reusable parts
        ├── context/     AuthContext (login state)
        ├── pages/       Home, Login, Register, Services, ProviderDetails,
        │                Booking, MyBookings, dashboards, NotFound
        ├── services/    api.js (shared Axios setup)
        └── utils/       helper functions
```

## Requirements

- Node.js 18 or newer
- MongoDB Community Server, running on the default port 27017 (or a MongoDB Atlas connection string)
- Git

## Installation and Setup

### 1. Get the code

```bash
git clone https://github.com/YOUR-USERNAME/local-connect.git
cd local-connect
```

### 2. Backend

```bash
cd backend
npm install
```

Create the settings file from the example (use `copy` on Windows Command Prompt or PowerShell, `cp` on Git Bash, Mac or Linux):

```bash
cp .env.example .env
```

Open `backend/.env` and set a strong `JWT_SECRET`. You can generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Add the sample data (providers, services, customers and reviews):

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

You should see `MongoDB connected` and `Server running on http://localhost:5000`.

### 3. Frontend

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173 in the browser.

## Environment Variables

**backend/.env**

| Name | Meaning | Example |
|---|---|---|
| `PORT` | Port of the API | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/localconnect` |
| `JWT_SECRET` | Secret used to sign login tokens | a long random string |
| `JWT_EXPIRES_IN` | How long a login stays valid | `7d` |
| `CLIENT_URL` | Address of the React app (allowed by CORS) | `http://localhost:5173` |
| `NODE_ENV` | `development` or `production` | `development` |

**frontend/.env**

| Name | Meaning | Example |
|---|---|---|
| `VITE_API_URL` | Address of the backend API | `http://localhost:5000/api` |

The `.env` files are never uploaded to GitHub. Only the `.env.example` files are.

## Test Accounts

These are created by `npm run seed`.

| Role | Email | Password |
|---|---|---|
| Customer | `anjali.mishra@seed.localconnect.com` | `customer123` |
| Customer | `rohit.patel@seed.localconnect.com` | `customer123` |
| Customer | `sneha.jain@seed.localconnect.com` | `customer123` |
| Provider (Electrician) | `sharma.electricals@seed.localconnect.com` | `provider123` |
| Provider (Plumber) | `verma.plumbing@seed.localconnect.com` | `provider123` |
| Provider (Carpenter) | `singh.carpentry@seed.localconnect.com` | `provider123` |
| Provider (Mechanic) | `quickfix.auto@seed.localconnect.com` | `provider123` |
| Provider (Painter) | `rangoli.painters@seed.localconnect.com` | `provider123` |
| Provider (Cleaning) | `sparklehome.cleaners@seed.localconnect.com` | `provider123` |
| Provider (AC Repair) | `coolair.ac@seed.localconnect.com` | `provider123` |
| Provider (Home Repair) | `homecare.handyman@seed.localconnect.com` | `provider123` |

Running `npm run seed` again removes only this sample data and creates it fresh. Accounts you register yourself are not touched.

## Pages

| URL | Page | Access |
|---|---|---|
| `/` | Home | Everyone |
| `/services` | Search and filter providers | Everyone |
| `/providers/:id` | Provider profile | Everyone |
| `/login`, `/register` | Login and registration | Logged-out users |
| `/booking/:providerId` | Booking form | Customers |
| `/my-bookings` | Bookings and reviews | Customers |
| `/customer-dashboard` | Customer dashboard | Customers |
| `/provider-dashboard` | Provider dashboard | Providers |

## API

The full list of endpoints, request fields and responses is in [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

## Booking Rules

- A booking starts as `pending`.
- The provider can accept or reject it. An accepted booking can be marked completed or cancelled.
- The customer can cancel a pending or accepted booking.
- Completed, rejected and cancelled bookings cannot be changed.
- A provider cannot accept two bookings at the same date and time.
- A customer can review a provider only after a completed booking, and only once. The provider's average rating updates automatically.

## Security

- Passwords are hashed with bcryptjs and are never stored or returned as plain text
- Login uses JWT tokens, and the secret is kept in environment variables
- Private routes check the token, and role-based access control separates customers from providers
- Users can only change their own bookings, profile and services
- Inputs are validated on both the frontend and the backend
- `.env` files and `node_modules` are excluded from Git

## Testing

**Backend:** the APIs were tested with Postman (registration, login, services, providers, bookings, reviews, and error cases such as missing token, wrong role and invalid input).

**Frontend:** the complete flow was tested in the browser with a customer and a provider logged in side by side: registration, login and logout, invalid login, protected routes, search and filters, provider profile, booking, accept and complete, cancel, reviews, dashboards, and mobile layout.

## Known Limitations and Future Improvements

- Profile photo upload (the field exists, but photos are not uploaded from the UI yet)
- Online payments
- Email or SMS notifications for booking updates
- Editing or deleting a review
- Password reset
- Extra security such as rate limiting for production use

## Author

Your Name Rajesh KUmar Sahu