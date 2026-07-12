# Bappa Fund Manager - User Manual

Welcome to the **Bappa Fund Manager**, a comprehensive, cloud-native web application designed specifically for Ganpati Mandals to seamlessly manage their collections, expenses, devotees, and branding.

## 🚀 Getting Started

### Cloud-First Architecture
This application is 100% powered by **Firebase Cloud Firestore** and **Firebase Authentication**, ensuring your data is securely synced across all devices in real-time. It is deployed and hosted on **Vercel**.

### Default Superadmin Login
Upon first launch, you can access the global management dashboard using the configured Superadmin account:
- **Email**: `admin@yourmandal.com` (Example)
- **Password**: `********`

*(Note: It is highly recommended to create your own Admin accounts and use those for daily operations).*

---

## 👥 User Roles & Permissions

The application supports a robust role-based access control (RBAC) system with five distinct roles:

1. **Superadmin**: Has global access to all features, including creating new companies/mandals, creating Admin accounts securely, and deleting duplicate companies.
2. **Admin**: Has full access within their specific Mandal. Can manage users, edit CMS settings (branding, themes, gallery), and view all financial reports.
3. **Treasurer**: Specialized role focusing on finances. Can manage expenses, view collections, and export reports, but cannot change Mandal settings or manage users.
4. **Volunteer**: The field worker role. Can only access the **Collection** module to accept donations and generate receipts.
5. **Viewer (Pending)**: When users first sign in via Google, they are assigned the Viewer role. They will see a "Pending Approval" screen until an Admin assigns them to a Mandal and grants permissions.

---

## 📱 Modern Mobile Experience

The application features a fully responsive, modern mobile layout:
- **Clean Header**: Uncluttered top bar focusing on your Mandal's branding.
- **Sliding Sidebar**: A beautiful hamburger menu that smoothly slides in to provide access to all navigation links, theme switchers, and profile settings without taking up valuable screen space.

---

## 🎨 CMS & Branding (Theme Customization)

Admins can completely customize the look and feel of the application to match their Mandal's identity via the **CMS** tab:
- **Mandal Details**: Update the Mandal Name, Address, and "About Us" information.
- **Social Media**: Add links to your Mandal's Facebook, Instagram, and YouTube.
- **Theme Colors**: Change the primary color palette. The app supports a dynamic color system that instantly applies your chosen hue across all buttons, active states, and backgrounds. Includes a beautiful Dark Mode.
- **Gallery**: Upload and manage high-quality photos (e.g., Aagman, Visarjan, Decorations) which are displayed on the public pages.

---

## 💰 Managing Collections & Receipts

### Collecting Funds
Volunteers and Admins can use the **Collection** tab to record donations.
- Enter the devotee's name, mobile number, and the donation amount.
- Select the payment mode (Cash, UPI, Bank Transfer).
- Generate a unique Receipt (e.g., `RCP-2026-000001`).

### Generating & Printing Receipts
Once a collection is recorded, the system generates a stunning, modern **Donation Receipt**.
- The receipt features your Mandal's custom branding and theme.
- Includes an **Authorized Digital Signature**.
- Features a **Print** button for physical copies.

### QR Code Verification
Every receipt includes an automatically generated **QR Code**. Devotees can scan this QR code with their smartphone to securely verify the authenticity of their receipt online.

---

## 📈 Expenses & Automated Reporting

Treasurers and Admins can track all Mandal expenditures via the **Expenses** tab.

### 1-Click Automated Expense Reports
To ensure complete transparency, you can easily export and email expense reports:
1. Navigate to the **Expenses** tab.
2. Click the **Email 3-Month Report** button.
3. The system will automatically generate an Excel file (`.xlsx`) containing all expenses from the last 3 months and email it to the configured administrator email address using the backend API.

---

## ⚙️ User Management

Admins can manage the Mandal's staff via the **Users** tab.
- Click **Add Member** to onboard a new user.
- You can store detailed information including: **First Name**, **Last Name**, **Mobile Number**, **Address**, and an optional **Aadhar Number**.
- Assign appropriate roles (Admin, Treasurer, Volunteer) to restrict access as needed.

---

## 🔒 Security & Data

The application uses **Firebase Firestore** security rules to ensure that users can only read and write data belonging to their assigned Mandal. Google Sign-In is integrated for seamless authentication. Local storage is only used for temporary preferences like Dark Mode.

***
*Powered by Dileep Singh | © 2026 Bappa Fund Manager*
