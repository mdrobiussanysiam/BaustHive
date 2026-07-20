# 🎓 BaustHive - University Digital Community Platform

![Flutter](https://img.shields.io/badge/Frontend-Flutter-02569B?style=for-the-badge&logo=flutter&logoColor=white)
![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/Database-MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![State Management](https://img.shields.io/badge/State_Management-BLoC%20%2F%20Cubit-blue?style=for-the-badge)

**BaustHive** is an exclusive, full-stack digital ecosystem designed for the students and alumni of the Bangladesh Army University of Science and Technology (BAUST). It bridges the gap between academic life and professional networking by offering a secure space for knowledge sharing, project showcasing, and career growth.

---

## ✨ Key Features

* **🔐 Secure Authentication:** JWT-based secure login, registration, and role management.
* **📰 Dynamic Social Feed:** Users can share articles, academic updates, and images with the community.
* **💬 Nested Comments System:** Deep community engagement through multi-level comments and interactive replies.
* **🤝 Professional Networking:** Follow/Unfollow system, detailed digital CV/Profiles indicating skills, departments, and achievements.
* **💼 Integrated Career Board:** Dedicated job module where alumni can post opportunities, and students can apply with a single click. Includes applicant tracking.
* **⏱️ Story Feature:** 24-hour expiring status updates for quick announcements.
* **🛡️ High-End Security:** API protected with Helmet (HTTP headers), Body Payload Limiting, and CORS policies.

---

## 🛠️ Technology Stack

### Frontend (Mobile App)
* **Framework:** Flutter (Dart)
* **State Management:** BLoC / Cubit
* **Routing:** GoRouter
* **UI/UX:** Custom design (Figma)

### Backend (RESTful API)
* **Runtime:** Node.js
* **Framework:** Express.js
* **Database:** MongoDB (Mongoose ORM)
* **Media Storage:** Cloudinary
* **Security:** Helmet, Bcrypt, CORS

---

## 🚀 Installation & Setup Guide

To run this project locally, follow these steps:

### Prerequisites
* Flutter SDK installed
* Node.js installed
* MongoDB (Local or Atlas URL)
* Cloudinary Account (for image uploads)

### 1️⃣ Backend Setup
```bash
# Navigate to the backend directory
cd backend

# Install dependencies
npm install

# Create a .env file and add your credentials (see .env template below)
touch .env

# Start the server (Development mode)
npm run dev
