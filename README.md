# 🚀 Smart Task Manager

> An AI-powered task management application built using **AntiGravity + Claude Code Multi-Agent Workflow**.

![Smart Task Manager](screenshots/app-dark-mode.png)

---

## 📋 Project Overview

**Smart Task Manager** is a modern, responsive web application that allows users to efficiently manage their tasks with features like priority levels, due dates, search/filter capabilities, and a beautiful dark mode. This project was built as part of a multi-agent collaboration assignment using AntiGravity and Claude Code.

### ✨ Features

#### Core Features
- ✅ **Add Tasks** — Create new tasks with a simple input form
- ✅ **Mark as Completed** — Toggle tasks between pending and completed states
- ✅ **Delete Tasks** — Remove tasks with smooth animations
- ✅ **View Pending & Completed Separately** — Filter tabs for All / Pending / Completed
- ✅ **Task Counter** — Real-time stats showing Total, Pending, and Completed counts
- ✅ **localStorage Persistence** — Tasks survive page refresh
- ✅ **Responsive Design** — Mobile-first layout that works on all screen sizes

#### Bonus Features
- 🔍 **Task Search** — Real-time search/filter tasks by keyword
- 🎯 **Task Priority** — Assign Low, Medium, or High priority with color-coded badges
- 🌙 **Dark Mode** — Toggle between light and dark themes (persisted via localStorage)
- 📅 **Due Date Selection** — Assign due dates with overdue detection

---

## 🏗️ Agent Structure

This project was built using a **4-agent multi-agent workflow**:

| Agent | Role | Responsibilities |
|-------|------|-------------------|
| **Planning Agent** | Architect | Requirements analysis, project structure, feature definition, roadmap |
| **Frontend Agent** | UI Designer | Modern UI design, responsive layout, animations, glassmorphism |
| **Backend Logic Agent** | Developer | Task CRUD logic, localStorage persistence, search, priority, dark mode |
| **Integration & Testing Agent** | QA | Connect frontend + backend, test all features, fix bugs, ensure UX |

---

## 📁 Project Structure

```
Antigravity-1/
├── index.html              # Main HTML structure
├── css/
│   └── style.css           # Complete design system (light/dark themes)
├── js/
│   └── app.js              # Application logic (TaskManager, ThemeManager, App)
├── screenshots/            # Application screenshots
├── README.md               # Project documentation
└── AntiGravity_ClaudeCode_Assignment.docx  # Assignment document
```

---

## 🚀 How to Run

1. **Clone or download** this repository
2. **Open** `index.html` in any modern web browser

**Or serve locally:**
```bash
npx serve .
```
Then open `http://localhost:3000` in your browser.

---

## 🛠️ Technologies Used

- **HTML5** — Semantic structure with accessibility attributes
- **CSS3** — Custom properties, glassmorphism, CSS Grid, Flexbox, animations
- **JavaScript (ES6+)** — Classes, modules, localStorage API, DOM manipulation
- **Google Fonts** — Inter font family

---

## 🎨 Design Highlights

- **Glassmorphism** — Frosted glass effect with backdrop-filter blur
- **Animated Background** — Floating gradient blobs with CSS keyframe animations
- **Micro-interactions** — Hover effects, scale animations, smooth transitions
- **Priority Color System** — High (Red), Medium (Amber), Low (Green)
- **Dark/Light Themes** — Full theme system with CSS custom properties
- **Responsive** — Adapts from mobile (380px) to desktop

---

## 📸 Application Screenshots

### Dark Mode
![Dark Mode](screenshots/app-dark-mode.png)

### Light Mode
![Light Mode](screenshots/app-light-mode.png)

---

## 👤 Author

Built as part of the **AntiGravity + Claude Code Assignment** using multi-agent AI-powered development workflow.

---

## 📄 License

This project is created for educational purposes as part of the AntiGravity assignment.
