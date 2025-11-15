# Setup Instructions

## Prerequisites

- Node.js 18+ installed
- Firebase project created with Firestore, Authentication, and Storage enabled
- Firebase configuration already provided in `lib/firebase/config.js`

## Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Firebase Setup**
   - The Firebase configuration is already set up in `lib/firebase/config.js`
   - Make sure your Firebase project has:
     - Firestore Database enabled
     - Authentication enabled (Email/Password provider)
     - Storage enabled

3. **Deploy Firestore Security Rules**
   - Copy the contents of `firestore.rules`
   - Go to Firebase Console → Firestore Database → Rules
   - Paste the rules and publish

4. **Create Firestore Indexes**
   - Go to Firebase Console → Firestore Database → Indexes
   - Create the following composite indexes (see FIRESTORE_SCHEMA.md for details):
     - Collection: `leads`, Fields: `assignedTo` (Ascending), `createdAt` (Descending)
     - Collection: `quotations`, Fields: `salesExecutiveId` (Ascending), `createdAt` (Descending)
     - Collection: `quotations`, Fields: `leadId` (Ascending), `createdAt` (Descending)
     - Collection: `orders`, Fields: `salesExecutiveId` (Ascending), `createdAt` (Descending)
     - Collection: `orders`, Fields: `leadId` (Ascending), `createdAt` (Descending)

5. **Create Initial Admin User**
   - You can create an admin user programmatically or through Firebase Console
   - To create via code, you'll need to:
     1. Sign up a user through the app (or Firebase Console)
     2. Manually update the user document in Firestore to set `role: "admin"`

6. **Run the Development Server**
   ```bash
   npm run dev
   ```

7. **Open the Application**
   - Navigate to [http://localhost:3000](http://localhost:3000)
   - You'll be redirected to login page if not authenticated

## Creating Users

### Option 1: Through Firebase Console
1. Go to Firebase Console → Authentication → Users
2. Add a new user with email/password
3. Go to Firestore → `users` collection
4. Create a document with the user's UID
5. Set fields: `email`, `name`, `role` (one of: `admin`, `manager`, `sales_executive`)

### Option 2: Programmatically
You can modify the signup function to allow admin creation, or create a separate admin setup script.

## Default Routes

- `/login` - Login page
- `/forgot-password` - Password reset
- `/dashboard/admin` - Admin dashboard (requires admin role)
- `/dashboard/manager` - Manager dashboard (requires manager role)
- `/dashboard/sales` - Sales executive dashboard
- `/leads` - Leads management
- `/quotations` - Quotations management
- `/orders` - Orders management
- `/performance` - Performance metrics (admin/manager only)

## Features Overview

### Lead Management
- Create, view, update leads
- Assign leads to sales executives
- Track lead status (New → Quoted → In Negotiation → Confirmed → Lost)
- Activity timeline for each lead

### Quotation Tracking
- Create quotations linked to leads
- Track price, quantity, product details
- View all quotations (admin) or own quotations (sales)

### Order Tracking
- Create orders from leads/quotations
- Track order status (Pending → In Production → Ready for Dispatch → Dispatched → Completed)
- Upload documents (PO copy, invoice, etc.)

### Dashboards
- **Admin/Manager**: View all data, performance charts, team metrics
- **Sales Executive**: View personal leads, quotations, orders, and performance

## Troubleshooting

### Common Issues

1. **Firebase connection errors**
   - Verify Firebase config in `lib/firebase/config.js`
   - Check that Firestore, Auth, and Storage are enabled in Firebase Console

2. **Permission denied errors**
   - Ensure Firestore security rules are deployed
   - Check that user has correct role in Firestore `users` collection

3. **Index errors**
   - Create the required composite indexes in Firestore
   - Wait for indexes to build (can take a few minutes)

4. **Authentication issues**
   - Ensure Email/Password provider is enabled in Firebase Authentication
   - Check that user document exists in Firestore `users` collection with correct role

## Production Deployment

1. Build the application:
   ```bash
   npm run build
   ```

2. Deploy to Vercel, Netlify, or your preferred hosting:
   - Connect your repository
   - Set environment variables if needed
   - Deploy

3. Update Firebase configuration if needed for production domain

