# 🔐 Password Generator History

<!-- Tech Stack Badges -->

![React](https://img.shields.io/badge/React-2024?style=for-the-badge&logo=react&logoColor=61DAFB&color=20232A)
![Node.js](https://img.shields.io/badge/Node.js-2024?style=for-the-badge&logo=node.js&logoColor=339933&color=20232A)
![Express.js](https://img.shields.io/badge/Express.js-2024?style=for-the-badge&logo=express&logoColor=white&color=000000)
![MongoDB](https://img.shields.io/badge/MongoDB-2024?style=for-the-badge&logo=mongodb&logoColor=47A248&color=20232A)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-yellow?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-Styling-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?style=for-the-badge&logo=vite&logoColor=white)

A full-stack **MERN Password Generator** that allows users to generate strong, random passwords, customize password settings, and securely maintain a history of generated passwords.

The application uses browser-based AES-GCM encryption to encrypt passwords before storing them in MongoDB.

---

## 📸 Screenshots

<!-- Add your project screenshots to a screenshots folder in the repository -->

### Password Generator

![Password Generator Screenshot](./screenshots/password-generator.png)

### Password History

![Password History Screenshot](./screenshots/password-history.png)

---

## ✨ Features

- **Random Password Generation** – Generate secure random passwords using the browser's Web Crypto API.
- **Customizable Password Length** – Choose password lengths between 4 and 64 characters.
- **Character Selection** – Include or exclude:
  - Uppercase letters (A–Z)
  - Lowercase letters (a–z)
  - Numbers (0–9)
  - Special symbols (!@#$...)
- **Password Strength Indicator** – Get a visual indication of password strength.
- **Copy to Clipboard** – Copy generated passwords with one click.
- **Password History** – Automatically save generated passwords.
- **Search History** – Quickly find previously generated passwords.
- **Show/Hide Passwords** – Reveal or hide saved passwords.
- **Delete History** – Delete individual entries or clear the entire history.
- **Client-Side Encryption** – Encrypt passwords using AES-GCM before sending them to the backend.
- **Responsive UI** – Clean, modern dark-themed interface for different screen sizes.

---

## 🛠️ Tech Stack

### Frontend

- React.js
- JavaScript (ES6+)
- CSS3
- Vite
- Lucide React

### Backend

- Node.js
- Express.js
- REST API

### Database

- MongoDB
- Mongoose

### Security

- Web Crypto API
- AES-GCM Encryption
- Cryptographically secure random number generation

---

## 📂 Project Structure

```text
password-generator-history-mern/
│
├── client/
│   ├── public/
│   └── src/
│       ├── App.jsx
│       ├── crypto.js
│       ├── main.jsx
│       └── styles.css
│
├── server/
│   ├── src/
│   │   ├── models/
│   │   │   └── History.js
│   │   ├── routes/
│   │   │   └── history.js
│   │   └── server.js
│   └── .env.example
│
├── .gitignore
├── package.json
└── README.md
```

---

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/)
- [MongoDB](https://www.mongodb.com/)
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/ajinkya029/password-generator-history-mern.git
```

### 2. Navigate to the Project Directory

```bash
cd password-generator-history-mern
```

### 3. Install Dependencies

```bash
npm install
npm run install:all
```

### 4. Configure Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/password_generator_history
CLIENT_ORIGIN=http://localhost:5173
```

For MongoDB Atlas, replace the local MongoDB URI with your Atlas connection string.

### 5. Start the Application

```bash
npm run dev
```

The application will run at:

- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:5000

---

## 🔌 API Endpoints

| Method | Endpoint           | Description               |
| ------ | ------------------ | ------------------------- |
| GET    | `/api/health`      | Check server status       |
| GET    | `/api/history`     | Retrieve password history |
| POST   | `/api/history`     | Save a generated password |
| DELETE | `/api/history/:id` | Delete a history entry    |
| DELETE | `/api/history`     | Clear password history    |

---

## 🔒 Security Implementation

This project uses the browser's Web Crypto API to provide:

- Cryptographically secure random password generation using `crypto.getRandomValues()`.
- AES-GCM encryption before passwords are transmitted to the backend.
- Encrypted password storage in MongoDB.
- Browser-local encryption key management.

**Security Note:** This is a learning project, not a security-audited password manager. The encryption key is stored in browser local storage. Use HTTPS and implement authentication, authorization, and additional security protections before production deployment.

---

## 🚀 Future Improvements

- User authentication and individual accounts.
- Password categories and custom labels.
- Export password history.
- Password expiration reminders.
- Enhanced password strength analysis.

---

## 👨‍💻 Author

**Ajinkya Dhatrak**

GitHub: [@ajinkya029](https://github.com/ajinkya029)

---

⭐ If you find this project useful, consider giving it a star!
