# High-Level Design (HLD) Document
**Project Name:** LaCantina
**Version:** 2.0 (Multi-Canteen Architecture)
**Status:** Approved

## 1. Introduction
### 1.1 Purpose
This document provides the High-Level Design (HLD) for LaCantina. It outlines the overall system architecture, major components, data models, and API endpoints, updated to reflect the new Multi-Canteen & Multi-Stall architecture.

### 1.2 Scope
The system allows college students to pre-order food from various stalls located across multiple canteens (e.g., Annapurna, PEB, CocoCola) on campus. It provides stall owners a dedicated dashboard to manage menus and real-time order queues.

## 2. System Architecture
The application follows a standard MERN stack architecture:
- **Frontend (Client):** React with Vite, styled with TailwindCSS for a premium, responsive, mobile-first UI.
- **Backend (Server):** Node.js with Express.
- **Database:** MongoDB (Mongoose ORM).
- **Authentication:** JWT (JSON Web Tokens).

## 3. Data Models
The core data structure relies on a hierarchical approach: `Canteen` → `Stall` → `Food Item`.

### 3.1 Canteen Schema
Represents a physical building/zone on campus.
- `_id`: ObjectId
- `name`: String (e.g., "Annapurna")
- `description`: String
- `imageUrl`: String

### 3.2 Stall Schema
Represents an individual vendor inside a canteen.
- `_id`: ObjectId
- `canteenId`: Reference to Canteen
- `ownerId`: Reference to User (Role: `stall_owner`)
- `name`: String
- `description`: String
- `imageUrl`: String

### 3.3 Food Item Schema
An individual menu item belonging to a specific stall.
- `_id`: ObjectId
- `stallId`: Reference to Stall
- `name`: String
- `price`: Number
- `description`: String
- `isAvailable`: Boolean
- `imageUrl`: String

### 3.4 User Schema
Manages auth and roles.
- `_id`: ObjectId
- `name`, `email`, `password` (hashed)
- `role`: Enum `['student', 'admin', 'stall_owner']`

### 3.5 Cart Schema
Stores current user intent. Strictly pinned to **one** `stallId` to prevent complex cross-stall routing and payment conflicts.
- `userId`: Reference to User
- `stallId`: Reference to Stall
- `items`: Array of [itemId, qty, price, name]

### 3.6 Order Schema
Finalized transaction.
- `_id`: ObjectId
- `userId`: Reference to User
- `stallId`: Reference to Stall
- `items`: Snapshot of items purchased
- `totalPrice`: Number
- `status`: Enum `['Placed', 'Preparing', 'Ready', 'Delivered']`

## 4. API Endpoints

### 4.1 Auth Routes (`/api/auth`)
- `POST /register`: Register a new user (`student` by default).
- `POST /login`: Authenticate and return JWT.

### 4.2 Canteen & Stall Routes (`/api/canteens`, `/api/stalls`)
- `GET /api/canteens`: List all canteens.
- `GET /api/canteens/:canteenId/stalls`: List all stalls inside a specific canteen.
- `GET /api/stalls/:stallId/menu`: List all food items offered by a specific stall.

### 4.3 Student Order Flow (`/api/cart`, `/api/orders`)
- `GET | POST | PUT | DELETE /api/cart`: Manage cart. The system validates that items cannot be mixed from different stalls.
- `POST /api/orders`: Convert the current cart into a live order.
- `GET /api/orders/:id`: Status polling endpoint for students to track their queue.

### 4.4 Stall Owner Operations (`/api/owner`)
**(Requires `stall_owner` JWT authorization)**
- `GET /owner/orders`: Fetch active unfulfilled orders for the owner's linked stall.
- `PUT /owner/orders/:id/status`: Transition the state (e.g., `Placed` -> `Preparing`).
- `GET /owner/menu`: Fetch editable menu items for the owner's stall.

## 5. UI/UX Flow
- **Dashboard:** Students log in to see a card grid of all Canteens.
- **Stall Selection:** Inside a Canteen, students see the available stalls inside.
- **Menu:** Inside a Stall, food items are listed. Mixed carts trigger a warning to clear the cart before proceeding.
- **Checkout:** Final order review page.
- **Order Tracker:** Visual progress bar (`Placed` → `Preparing` → `Ready` → `Delivered`) updating in real-time.
- **Owner View:** Stall owners land directly on a real-time Kanban-style queue dashboard to update order status efficiently.
