<div align="center">
  <img src="https://img.icons8.com/color/96/000000/receive-cash.png" alt="Logo" width="80" height="80">
  <h1 align="center">Enterprise Reimbursement Management System</h1>

  <p align="center">
    A scalable, secure, and intelligent platform to streamline corporate expense claims and multi-level approvals.
    <br />
    <a href="#features"><strong>Explore the docs »</strong></a>
    <br />
    <br />
    <a href="#">View Demo</a>
    ·
    <a href="#">Report Bug</a>
    ·
    <a href="#">Request Feature</a>
  </p>

  <p align="center">
    <img src="https://img.shields.io/badge/React-18.3-blue.svg?style=for-the-badge&logo=react" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-5.8-blue.svg?style=for-the-badge&logo=typescript" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-5.4-purple.svg?style=for-the-badge&logo=vite" alt="Vite" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC.svg?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
  </p>
</div>

<details open>
  <summary>Table of Contents</summary>
  <ol>
    <li><a href="#about-the-project">About The Project</a></li>
    <li><a href="#key-features">Key Features</a></li>
    <li><a href="#technical-architecture">Technical Architecture</a></li>
    <li><a href="#getting-started">Getting Started</a></li>
    <li><a href="#user-roles--workflows">User Roles & Workflows</a></li>
    <li><a href="#project-structure">Project Structure</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
  </ol>
</details>

## About The Project

Corporate expense management is often plagued by paper receipts, manual data entry, opaque approval pipelines, and delayed reimbursements. 

**Enterprise Reimbursement Management System** is a next-generation web application designed to eliminate this friction. By implementing a robust Role-Based Access Control (RBAC) architecture, smart OCR receipt parsing, automated policy validation, and an interactive analytics suite, the platform ensures that organizations can manage expenses transparently and efficiently.

This project was engineered adhering to professional software engineering standards, making it highly maintainable, strongly typed, and production-ready.

## Key Features

* 🔐 **Secure Role-Based Access Control (RBAC)**: Distinct, isolated dashboard environments for Employees, Approvers, Managers, and Admins.
* 🧠 **Smart Expense Engine**: 
  * Auto-calculates authenticity scores and validates claims against corporate policies.
  * Cost Estimator utilizing predefined metrics for travel, food, and stay based on Indian cities.
  * Simulated OCR Data Extraction for seamless receipt scanning.
* 📊 **Real-time Admin Analytics**: Comprehensive data visualization using Recharts to track expense trends by category, status, and employee performance.
* 🌐 **Multi-currency Support**: Built-in currency converter handling dynamic international expense claims.
* 🎨 **Modern & Accessible UI**: Fully responsive, glassmorphic UI built with Shadcn, Framer Motion animations, and Radix UI primitives for ultimate accessibility.

## Technical Architecture

The application is built on a modern, high-performance React stack:

### Frontend
* **Core**: React 18, TypeScript, Vite
* **Routing**: React Router DOM v6
* **State & Data**: React Query, Zustand/Context API (Custom Store)
* **Styling**: Tailwind CSS, PostCSS
* **UI Components**: Shadcn UI, Radix UI headless components
* **Animations**: Framer Motion
* **Charts**: Recharts

### Tooling & Quality Assurance
* **Linting & Formatting**: ESLint (Flat Config), Prettier
* **Testing**: Vitest, React Testing Library, Playwright (E2E)
* **Validation**: Zod schema validation

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

* Node.js (v18.0.0 or higher)
* npm or yarn

### Installation

1. Clone the repository
   ```sh
   git clone https://github.com/your_username/reimbursement_management-team-synatax.git
   ```
2. Navigate to the project directory
   ```sh
   cd reimbursement_management-team-synatax
   ```
3. Install NPM packages
   ```sh
   npm install
   ```
4. Start the Vite development server
   ```sh
   npm run dev
   ```
5. Open your browser and visit `http://localhost:5173`

## User Roles & Workflows

The system simulates a real-world corporate hierarchy:

* **Employee**: 
  * Submits expense claims with receipt uploads (OCR simulated).
  * Uses the Trip Cost Estimator to plan upcoming business travel.
  * Tracks real-time status of their submitted expenses.
* **Approver / Manager**:
  * Reviews pending expenses in their queue.
  * Leaves comments and approves/rejects claims forming an immutable "Approval Trail".
* **Admin**:
  * Has global oversight over the entire organization.
  * Manages user accounts, assigns roles, and configures company-wide approval rules (e.g., Min. Approval %, required levels).
  * Accesses deep analytics to audit corporate spending.

## Project Structure

```text
src/
├── components/       # Reusable UI components (Shadcn, layouts, etc.)
│   └── ui/           # Base UI primitives
├── contexts/         # React contexts (e.g., AuthContext)
├── hooks/            # Custom React hooks
├── lib/              # Core business logic
│   ├── engines.ts    # OCR, Estimator, and Validation logic
│   ├── store.ts      # State management and mock database operations
│   └── utils.ts      # Tailwind merging and generic utilities
├── pages/            # Page-level components matching routes
│   ├── AdminDashboard.tsx
│   ├── EmployeeDashboard.tsx
│   └── ...
├── App.tsx           # Application root & Router configuration
└── main.tsx          # React entry point
```

## Contributing

Contributions are what make the open-source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

If you have a suggestion that would make this better, please fork the repo and create a pull request. You can also simply open an issue with the tag "enhancement".
Don't forget to give the project a star! Thanks again!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## Standards & Practices

This project adheres to strict software engineering standards to serve as a benchmark for programs like Google Summer of Code (GSoC) and MLH Fellowship:
* **Strict Type Safety**: `any` types are actively avoided in favor of precise generic typing.
* **Component Modularity**: Monolithic logic is split into highly cohesive, loosely coupled modules.
* **Code Documentation**: Complex business logic within `lib/engines.ts` is heavily documented.

## License

Distributed under the MIT License. See `LICENSE` for more information.

---
<div align="center">
  <sub>Built with ❤️ by Team Synatax.</sub>
</div>
