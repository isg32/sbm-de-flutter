# SBM-Phi - Society Management System

A comprehensive residential society management platform built with React, TypeScript, and Supabase.

> Design Engineering Project By:
- [Neel Patel](mailto:patelneel9609@gmail.com)
- [Sapan Gajjar](mailto:sapangajjar101105@gmail.com)

## Features

- **Bill Management** - View and pay maintenance bills with integrated payment gateway
- **Complaint Tracking** - Raise and track complaints with admin responses
- **Amenity Booking** - Reserve common facilities (halls, pools, courts, etc.)
- **Parking Management** - Request and manage parking spaces
- **Visitor Logs** - Track visitor entries and exits
- **Notice Board** - View society announcements and notices
- **Document Management** - Upload and manage property documents
- **Admin Dashboard** - Complete admin panel for managing users, flats, billing, and finances
- **Payment Ledger** - Transaction history and CSV export functionality
- **Receipt Generation** - Download payment receipts for completed transactions

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **UI**: shadcn/ui, Tailwind CSS, Radix UI
- **Backend**: Supabase (PostgreSQL, Authentication, Row Level Security)
- **State Management**: React Query, Context API
- **Routing**: React Router DOM

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
# Create .env file with:
# VITE_SUPABASE_URL=your_supabase_url
# VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_key

# Start development server
npm run dev
```

## Build

```bash
npm run build
```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/          # Page components (user & admin)
├── contexts/       # React contexts (Auth)
├── integrations/   # Supabase client & types
└── lib/            # Utility functions
```

## License

Private - Made by Neel and Sapan
