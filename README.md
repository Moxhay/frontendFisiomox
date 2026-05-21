# FisioMox

A full-stack appointment management SaaS designed for physiotherapy clinics, focused on exploring real-world business logic, booking flows and payment integration.

![landingPage](./assets/screenshots/landing.png)

## About

FisioMox is a fullstack appointment management system built to explore more complex application flows and backend-driven business logic.

The project focuses on areas such as:
- Appointment booking validation
- Stripe payment integration
- RBAC authorization
- Frontend/backend synchronization
- Remote state management with TanStack Query

My goal with this project was not only to build a complete SaaS application, but also to challenge myself by working on problems and technologies I had not explored before.

## Features

### For Physiotherapists
- Weekly calendar with appointment management
- Daily appointment overview
- Earnings dashboard with revenue statistics
- Work schedule and pricing configuration
- Schedule exceptions and custom availability
- Appointment cancellation and management

### For Patients
- Browse physiotherapists and availability
- Online appointment booking
- Secure Stripe payment flow
- Appointment history and tracking
- Self-service cancellation system

### Multi-Role System
- Physiotherapist dashboard and management tools
- Patient booking and appointment interface

> **Note**: For demo purposes, anyone can register as a physiotherapist to test all application flows.

## Technical Challenges

- Preventing double bookings through backend validation
- Handling Stripe payment flows with PaymentIntents, 3DS and webhooks
- Managing role-based access control (RBAC)
- Synchronizing booking state between frontend and backend
- Managing cache invalidation and remote state with TanStack Query
- Structuring a scalable frontend/backend architecture

## Architecture

The project is split into separate frontend and backend applications:

- Frontend: Next.js + TanStack Query
- Backend: Express + Prisma + PostgreSQL
- Payments: Stripe PaymentIntents + webhooks
- Authentication: Session-based auth with RBAC

## Screenshots

<div align="center">

### Physio Schedule
![Schedule](./assets/screenshots/schedule.png)

### Physio Settings
![settings](./assets/screenshots/settings.png)

### Earnings Dashboard
![Earnings](./assets/screenshots/earnings.png)

### Patient Dashboard
![dashboard](./assets/screenshots/pdashboard.png)

### Booking Flow

#### Step 1
![step1](./assets/screenshots/step1.png)

#### Step 2
![step2](./assets/screenshots/step2.png)

#### Step 3
![step3](./assets/screenshots/step3.png)

</div>

## Tech Stack

### Frontend

| Technology | Purpose |
|------------|---------|
| Next.js App Router | Frontend framework |
| React | UI library |
| TypeScript | Improved type safety |
| Tailwind CSS | Styling |
| TanStack Query | Remote state & cache management |

### Backend

| Technology | Purpose |
|------------|---------|
| Express.js | REST API |
| Prisma ORM | Database access |
| PostgreSQL | Database |
| Stripe | Payments |
| Vitest | Testing |

## Project Structure

```bash
backend/
└── src/
    ├── controllers/    # Business logic
    ├── middleware/     # Auth, validation, rate limiting
    ├── routes/         # API endpoints
    ├── lib/            # Prisma & Stripe clients
    ├── jobs/           # Scheduled cleanup tasks
    └── tests/          # Test suites

frontend/
└── src/
    ├── app/            # Next.js App Router
    ├── components/     # React components
    ├── hooks/          # Custom hooks
    └── contexts/       # Application contexts
