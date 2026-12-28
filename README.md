# Hi, I'm Krishna Raykwar 👋

> **I'm Krishna** — a Python developer who loves building structured object-oriented systems, stateful workflows, and zero-dependency data tools from scratch. What started as **100 Days of Code** grew into **27 real-world Python applications** — ranging from multi-class OOP engines and terminal simulators to a Tkinter GUI chess game and a full-stack web billing dashboard (`SubFlow Pro`) served right from Python. Right now, I'm sharpening my edge in **DSA (NeetCode)** and **Data Manipulation with NumPy & Pandas**.

[![🌐 Portfolio Website](https://img.shields.io/badge/🌐_Live_Portfolio-krishna--raykwar--python--systems--portfolio.ai.studio-0A66C2?style=for-the-badge)](https://krishna-raykwar-python-systems-portfolio.ai.studio)
[![💼 LinkedIn](https://img.shields.io/badge/💼_LinkedIn-Krishna_Raykwar-0077B5?style=for-the-badge)](https://www.linkedin.com/in/krishna-raykwar-246b39445)

---

## 🌐 Live Portfolio Website

Want to explore my work interactively on the web? Visit my portfolio here:  
👉 **[krishna-raykwar-python-systems-portfolio.ai.studio](https://krishna-raykwar-python-systems-portfolio.ai.studio)**

---

## ⭐ Flagship Systems (The Heavy Hitters)

Out of all **27 projects** in my codebase, these are the ones that push architecture, state handling, web/GUI rendering, and domain logic the furthest:

### 1. SubFlow Pro — Billing & Revenue OS
- **Highlights:** `6-Class OOP Engine` • `ThreadingHTTPServer + Web UI` • `18% GST & Retry Logic` • `JSON Persistence + CSV Export`
- A recurring subscription and billing engine paired with a built-in browser dashboard (`HTML/CSS/JS` served via Python's `ThreadingHTTPServer`). Handles masked Card/UPI payment methods, expiry checks, `PAST_DUE` retry counters, plan switching, pause/resume/cancel lifecycles, and automatic state saving.

### 2. Smart Chess Game
- **Highlights:** `Tkinter GUI Canvas` • `Piece Rule Engine` • `Capture-Prioritizing AI`
- An interactive desktop chess game with a custom `8x8` board canvas, turn indicators, move/path validation across all six piece types, and a computer opponent (`ComputerPlayer`) that prioritizes capture moves when available.

### 3. Stock Market Trading & Portfolio Simulator
- **Highlights:** `Live Price Fluctuation` • `Weighted Average Buy Price` • `Realized/Unrealized PnL & Net Worth`
- Simulates daily percentage price swings across market tickers, recalculates average buy cost on additional purchases, tracks holdings, and computes total net worth (`cash + portfolio value`).

### 4. WealthMatrix
- **Highlights:** `Budget Composition` • `Overdraft Protection` • `Expense & Income Ledger`
- A personal finance tracker linking `User`, `Expense`, and `BudgetManager` so expenses exceeding the available balance are blocked before corrupting state.

### 5. LogiMatrix (Warehouse & Supply Chain Management)
- **Highlights:** `Inventory + Supplier Mapping` • `Low-Stock Alerts (<= 5)` • `CSV & JSON Export`
- Manages products, suppliers, stock dispatches, and restocking workflows with automatic low-stock warnings (`<= 5` units) and persistent CSV/JSON exports.

### 6. ShadowLock Credentials Vault
- **Highlights:** `Master Password Gate` • `Password Strength Validator` • `Custom CSV & JSON Serialization`
- A local credential vault with master-key unlock state, password strength checks (length, digit, symbol), masked/unmasked retrieval, and custom serialization.

### 7. GoRide Core (Ride-Sharing Simulator)
- **Highlights:** `Multi-Level Inheritance` • `Polymorphic Fare Engine` • `Rider & Driver State`
- Models `Rider` and `Driver` inheriting from `User`, wallet balance checks before ride booking, driver availability states, and polymorphic fare calculation across `Bike`, `Sedan`, and `SUV`.

---

## 🛠️ Tech Stack & Engineering Pillars

- **Languages:** Python (OOP, System Design, State Workflows), SQL
- **Data Libraries:** NumPy (Arrays, Matrix Math), Pandas (Data Ingestion, Cleaning & Analysis)
- **Core Concepts:** Inheritance, Polymorphism, Encapsulation, Composition, State Machines, Regex (`re`), DSA (NeetCode Practice)
- **Persistence & Interfaces:** Native File I/O, JSON & CSV Serialization, `tkinter` GUI, Python `http.server` Web UI, Git & GitHub

---

## 📂 Complete 27-Project Engineering Catalog

Every project below lives in my Python engineering journey—built with real classes, edge-case checks, and interactive flows:

### 🏦 Finance, Trading & Billing
1. **SubFlow Billing Engine (`SubFlow Pro`):** Subscription lifecycle engine with masked payment methods, expiry validation, automated retries, 18% GST invoicing, JSON state persistence, CSV export, and a browser UI.
2. **Stock Market Trading & Portfolio Simulator:** Market price simulator with average buying cost math, portfolio valuation, PnL calculation, and net worth tracking.
3. **WealthMatrix:** Personal budget and expense manager with balance checks, income additions, and expense history.
4. **Insurance Claim Management System:** Customer, policy, and claim workflow supporting coverage checks, claim approval/rejection, and remaining coverage updates.
5. **Banking System (`BankAccount`):** Encapsulated account class protecting balance and PIN state with deposit, withdrawal, and balance lookup methods.
6. **ATM Machine Simulator:** Interactive console ATM supporting PIN verification, deposits, withdrawals, PIN changes, and balance tracking.

### 📦 Supply Chain, Retail, Booking & Smart Spaces
7. **LogiMatrix (Warehouse & Supply Chain):** Product and supplier management with stock dispatch, restocking, low-stock alerts (`<= 5`), tabular view, and CSV/JSON export.
8. **Cloud Kitchen / Restaurant Billing System:** Menu, order, and kitchen workflow (`Received → Cooking → Ready → Billed`) with 5% GST, percentage discounts, and daily revenue tracking.
9. **Smart Parking & EV Charging System:** Spot allocation by vehicle type and EV charger availability, active charging session tracking, and combined parking + EV billing.
10. **E-Commerce Shopping Cart System:** Product catalog and cart manager handling stock validation, quantity updates, and bill calculation.
11. **Smart Vending Machine:** Slot-based vending system (`A1`, `B1`, etc.) with money insertion, stock checks, item dispensing, and change return.
12. **Digital Movie Ticket Booking:** Showtime schedule and 2D seat matrix (`rows x cols`) preventing double-booking with formatted ticket confirmation.
13. **Virtual Garage & Vehicle System:** Base `Vehicle` class with `Car` and `Bike` subclasses overriding acceleration behavior inside a `Garage` collection.

### 🎓 Education, Health & Enterprise Systems
14. **University & Student Management System:** `Person` base class extended by `Student` and `Professor`, with course seat limits, professor assignment, grading, and credit-weighted CGPA calculation.
15. **Online Examination System:** Role-based login for `Teacher` and `Student` to create exams, add multiple-choice questions, attempt tests, and review past scores.
16. **Learning Progress Tracker (`LearnMatrix`):** Student tracker with regex email validation, duplicate email checks, course progress percentages, formatted matrix table, and CSV/JSON export.
17. **Online Course / LMS System:** Course creation, duplicate-safe student enrollment, roster inspection, and CSV ledger export.
18. **EduTrack (`Student-Performance-Tracker`):** Evaluates student averages and attendance to flag learners needing improvement (`avg < 50` or `attendance < 75`).
19. **Hospital Patient & Doctor Management System:** Registers patients and doctors, manages doctor availability, schedules/cancels appointments, and displays full system records.
20. **Payroll & Attendance System:** Tracks employee profiles, `P/A` attendance, pro-rata monthly salary (`base_salary / 30 * present_days`), tabular dashboard, and CSV export.
21. **Recruitment & Job Portal System:** Job posting creation, closing postings, minimum experience check (`>= 1` year), applicant tracking, and CSV export.
22. **School Library Management System:** `Book` and `Library` classes tracking availability (`is_issued`), book issuance, and duplicate/missing book error handling.
23. **Library Management System:** Interactive borrow/return console system managing available book lists and student requests.

### 🎮 Games, Security & Utilities
24. **Smart Chess Game:** Full `tkinter` GUI chess board with piece movement rules, capture-prioritizing AI (`ComputerPlayer`), and win detection.
25. **ShadowLock:** Password vault with master password unlock, password strength validation, masked password reveal option, and CSV/JSON export.
26. **Simple Python Calculator:** Quick terminal calculator performing addition, subtraction, multiplication, and division.

---

## 🎯 Current Focus

- Refining algorithmic problem-solving and time/space complexity analysis through **DSA on NeetCode**.
- Building practical data cleaning, exploratory data analysis (EDA), and numerical workflows with **NumPy** and **Pandas**.

---

## 📫 Connect With Me

- **Live Portfolio:** [krishna-raykwar-python-systems-portfolio.ai.studio](https://krishna-raykwar-python-systems-portfolio.ai.studio)
- **LinkedIn:** [linkedin.com/in/krishna-raykwar-246b39445](https://www.linkedin.com/in/krishna-raykwar-246b39445)
