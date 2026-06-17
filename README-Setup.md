# EduCore Firebase Setup Guide

Welcome to **EduCore — School Management System**!

Since this project relies heavily on Firebase Authentication and Firestore, you need to properly initialize your database to get started.

## Step 1: Fix Firestore Security Rules (For Development)

By default, Firestore might block all read/write requests, preventing the `seedUsers.js` script from creating the initial Admin role. 

To fix this:
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Select your project and navigate to **Firestore Database**.
3. Click on the **Rules** tab.
4. Replace the existing rules with the following temporarily for development:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      // WARNING: This allows anyone to read/write. ONLY for local development!
      allow read, write: if true; 
    }
  }
}
```

5. Click **Publish**.

## Step 2: Seed the Admin User

Now that the database is open, run the seeder script again to generate your login credentials:

```bash
node seedUsers.js
```

This script will create two users:
* **Admin**: `admin@educore.com` (password: `adminpassword123`)
* **Accountant**: `accountant@educore.com` (password: `accountant123`)

## Step 3: Secure the Database (Important!)

Once your users are created, you **must** restrict the database rules again so random users cannot delete your school's data.

Go back to the **Rules** tab in Firestore and replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Check if the user is an admin
    function isAdmin() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Check if the user is an accountant
    function isAccountant() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'accountant';
    }

    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if isAdmin();
    }
    
    match /students/{studentId} {
      allow read: if request.auth != null;
      allow write: if isAdmin();
    }
    
    match /admissions/{admissionId} {
      // Anyone can submit an admission request (if public) or only logged-in users
      allow read, write: if true; 
    }
    
    match /fees/{feeId} {
      allow read: if request.auth != null;
      allow write: if isAdmin() || isAccountant();
    }
  }
}
```

## Step 4: Login

Start the application:
```bash
npm run dev
```

Navigate to `http://localhost:5173/login` and log in with the `admin@educore.com` account!
