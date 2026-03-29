# FRONTEND SPECIFICATION AND CONTEXT

## 1. GLOBAL STRUCTURE
* `/login`
  * Purpose: User authentication
  * Entry points: Browser URL, Navbar "Log In" button, redirects from protected routes, "Sign in" link on registration page
* `/register`
  * Purpose: User account creation
  * Entry points: Browser URL, Navbar "Sign Up" button, "Create an account" link on login page
* `/`
  * Purpose: Display list of canteens
  * Entry points: Browser URL, Navbar logo click, automatic redirect after login/registration
* `/canteens/:id/stalls`
  * Purpose: Display list of stalls within a selected canteen
  * Entry points: Click on a canteen card in DashboardPage
* `/stalls/:id/menu`
  * Purpose: Display food items sold by a specific stall
  * Entry points: Click on a stall card in CanteenPage
* `/cart`
  * Purpose: Review cart items and checkout
  * Entry points: Cart icon in Navbar (student role only), Cart conflict banner button
* `/orders/:id`
  * Purpose: Display live tracking status for an order
  * Entry points: Automatic redirect after checkout in CartPage
* `/owner`
  * Purpose: Dashboard for stall owners to manage incoming orders
  * Entry points: Navbar "Stall Dashboard" button (stall_owner role only)
* `/admin`
  * Purpose: Global order management view
  * Entry points: Navbar "Admin Panel" button (admin role only)
* `/admin/menu`
  * Purpose: Global menu management for administrators
  * Entry points: "Manage Menu" link on AdminDashboard

## 2. LAYOUT SYSTEM
* `/login` & `/register`
  * Layout type: Single column, horizontally and vertically centered
  * Sections in order: Brand icon block, Title/Subtitle, Form container card, Footer redirect link
  * Fixed vs scrollable regions: Fixed sticky Navbar, scrollable page form
  * Navigation elements: Top Navbar
* `/` (Dashboard)
  * Layout type: Single column wrapper containing a responsive multi-column grid
  * Sections in order: Page Title & Subtitle, Grid of Canteens
  * Fixed vs scrollable regions: Fixed sticky Navbar, scrollable content
  * Navigation elements: Top Navbar
* `/canteens/:id/stalls`
  * Layout type: Single column wrapper containing a responsive multi-column grid
  * Sections in order: Back link, Title & Subtitle, Conditional Empty State or Grid of Stalls
  * Fixed vs scrollable regions: Fixed sticky Navbar, scrollable content
  * Navigation elements: Top Navbar
* `/stalls/:id/menu`
  * Layout type: Single column wrapper containing a responsive multi-column grid
  * Sections in order: Back link, Stall header (Image + Name), Conditional Conflict Banner, Menu grid
  * Fixed vs scrollable regions: Fixed sticky Navbar, scrollable content
  * Navigation elements: Top Navbar
* `/cart`
  * Layout type: Single column wrapper
  * Sections in order: Header (Title + Icon), Conditional Error/Warning banners, List of CartItems, Checkout Summary footer card
  * Fixed vs scrollable regions: Fixed sticky Navbar, scrollable content
  * Navigation elements: Top Navbar
* `/orders/:id`
  * Layout type: Single column wrapper
  * Sections in order: Header container (Title + Order ID badge), StatusTracker component, Conditional status context banners
  * Fixed vs scrollable regions: Fixed sticky Navbar, scrollable content
  * Navigation elements: Top Navbar
* `/owner`
  * Layout type: Single column wrapper containing a responsive multi-column grid
  * Sections in order: Header container with live-update badge, Conditional Empty State or Grid of Orders
  * Fixed vs scrollable regions: Fixed sticky Navbar, scrollable content
  * Navigation elements: Top Navbar
* `/admin`
  * Layout type: Single column wrapper
  * Sections in order: Flex Header (Title + link to Menu), List of OrderCards
  * Fixed vs scrollable regions: Fixed sticky Navbar, scrollable content
  * Navigation elements: Top Navbar
* `/admin/menu`
  * Layout type: Single column wrapper
  * Sections in order: Flex Header (Title + Add Button), List of Menu items with action buttons
  * Fixed vs scrollable regions: Fixed sticky Navbar, scrollable content
  * Navigation elements: Top Navbar

## 3. COMPONENT INVENTORY
* Navbar
  * Location(s) used: App.jsx (globally applied to all routes)
  * Variants: Guest layout, Student layout, Stall Owner layout, Admin layout
  * States: Default
  * Props: None
  * Outputs: Triggers `logout` action
* FoodCard
  * Location(s) used: StallMenuPage
  * Variants: Normal, Disabled
  * States: Out of stock (red badge instead of buttons), Disabled (opacity 60, grayscale), Adding (button disabled with text "Adding...")
  * Props: `item` (food object), `disabled` (boolean)
  * Outputs: Triggers `addToCart` action
* CartItem
  * Location(s) used: CartPage
  * Variants: Valid, Invalid
  * States: Deleted (red background and removed badge), Unavailable (amber availability badge)
  * Props: `item` (cart array object)
  * Outputs: Triggers `updateQuantity` action
* StatusTracker
  * Location(s) used: OrderStatusPage
  * Variants: Single
  * States: Completed steps (emerald background, check icon), Current step (emerald ring, scaled icon), Pending steps (gray text), Preparing step detail box (blue background, spinning icon)
  * Props: `status` (string), `estimatedMins` (number)
  * Outputs: None
* OrderCard
  * Location(s) used: AdminDashboard
  * Variants: Read-only format, Admin interactive format
  * States: Default
  * Props: `order` (order object), `isAdmin` (boolean), `onStatusUpdate` (function)
  * Outputs: Triggers `onStatusUpdate` with ID and new values
* AddItemModal
  * Location(s) used: AdminMenuPage
  * Variants: Single modal popup
  * States: Default
  * Props: `onAdd` (function), `onClose` (function)
  * Outputs: Form submission payload, close trigger
* EditItemModal
  * Location(s) used: AdminMenuPage
  * Variants: Single modal popup
  * States: Default
  * Props: `item` (menu object), `onEdit` (function), `onClose` (function)
  * Outputs: Form submission payload, close trigger

## 4. DATA BINDING
* Navbar
  * Data displayed: First name part of username, Cart item count
  * Data type: String, Number
  * Source: Computed from Context
* DashboardPage
  * Data displayed: Canteen Name, Canteen Image
  * Data type: String, String (Base64/URL)
  * Source: `GET /canteens`
* CanteenPage
  * Data displayed: Stall Name, Stall Image
  * Data type: String, String (Base64/URL)
  * Source: `GET /canteens/:id/stalls`
* StallMenuPage
  * Data displayed: Stall Name, Stall Image
  * Data type: String, String (Base64/URL)
  * Source: `GET /stalls/:id/menu`
* FoodCard
  * Data displayed: Item Name, Price, Category, Image, Availability status, Local quantity selection
  * Data type: String, Number, String, String (Base64/URL), Boolean, Number
  * Source: Inherited from component Props
* CartItem
  * Data displayed: Item Name, Item Price, Item Quantity, Subtotal, Deleted Flag, Available Flag
  * Data type: String, Number, Number, Number, Boolean, Boolean
  * Source: Inherited from component Props (derived from CartContext)
* CartPage
  * Data displayed: Overall order Total Price
  * Data type: Number
  * Source: Computed logically from CartContext
* StatusTracker
  * Data displayed: Current state text, Estimated Minutes remaining
  * Data type: String, Number
  * Source: Inherited from component Props
* OrderStatusPage
  * Data displayed: Order ID
  * Data type: String
  * Source: URL Parameters
* OwnerDashboard (Order view)
  * Data displayed: Order IDs, Student Names, Item Names array, Quantities array, Total Price calculation, Order Status strings
  * Data type: Object arrays
  * Source: `GET /owner/orders`
* AdminDashboard
  * Data displayed: Map of incoming system orders
  * Data type: Object arrays
  * Source: `GET /admin/orders`
* AdminMenuPage
  * Data displayed: Menu item Name, Category, Price, Availability state
  * Data type: String, String, Number, Boolean
  * Source: `GET /menu`

## 5. BACKEND INTERFACES
* Fetch Canteens
  * Endpoint URL: `/canteens`
  * HTTP method: GET
  * Request parameters/body: None
  * Response structure: Array of Canteen objects
  * Trigger point: DashboardPage load
* Fetch Stalls
  * Endpoint URL: `/canteens/:id/stalls`
  * HTTP method: GET
  * Request parameters/body: URL Parameter `:id`
  * Response structure: Array of Stall objects
  * Trigger point: CanteenPage load
* Fetch Stall Menu
  * Endpoint URL: `/stalls/:id/menu`
  * HTTP method: GET
  * Request parameters/body: URL Parameter `:id`
  * Response structure: `{ stall: { ... }, menu: [ ... ] }`
  * Trigger point: StallMenuPage load
* Checkout / Place Order
  * Endpoint URL: `/orders`
  * HTTP method: POST
  * Request parameters/body: Configured via API interface mapping
  * Response structure: `{ order: { _id: "..." } }`
  * Trigger point: "Place Order" button click in CartPage
* Fetch Owner Orders
  * Endpoint URL: `/owner/orders`
  * HTTP method: GET
  * Request parameters/body: None
  * Response structure: Array of Order objects
  * Trigger point: OwnerDashboard mount & recurring 10-second polling
* Update Owner Order Status
  * Endpoint URL: `/owner/orders/:id/status`
  * HTTP method: PUT
  * Request parameters/body: `{ status: "..." }`
  * Response structure: Success confirmation
  * Trigger point: Status action button clicks inside Order container in OwnerDashboard
* Fetch Admin Orders
  * Endpoint URL: `/admin/orders`
  * HTTP method: GET
  * Request parameters/body: None
  * Response structure: Array of Order objects
  * Trigger point: AdminDashboard mount & recurring 10-second polling
* Update Admin Order Status
  * Endpoint URL: `/admin/orders/:id/status`
  * HTTP method: PUT
  * Request parameters/body: `{ status: "...", estimatedMins: ... }`
  * Response structure: Success confirmation
  * Trigger point: Form dropdown change or numeric input modification in AdminDashboard OrderCards
* Fetch Admin Menu View
  * Endpoint URL: `/menu`
  * HTTP method: GET
  * Request parameters/body: None
  * Response structure: Array of Menu items
  * Trigger point: AdminMenuPage mount and strictly after any edits/deletes
* Create Admin Menu Item
  * Endpoint URL: `/admin/menu`
  * HTTP method: POST
  * Request parameters/body: `{ name: "...", price: ..., category: "...", isAvailable: ... }`
  * Response structure: Success confirmation
  * Trigger point: "Add Item" button click within AddItemModal
* Update Admin Menu Item
  * Endpoint URL: `/admin/menu/:id`
  * HTTP method: PUT
  * Request parameters/body: `{ name: "...", price: ..., category: "...", isAvailable: ... }`
  * Response structure: Success confirmation
  * Trigger point: "Save Changes" button click within EditItemModal
* Delete Admin Menu Item
  * Endpoint URL: `/admin/menu/:id`
  * HTTP method: DELETE
  * Request parameters/body: URL Parameter `:id`
  * Response structure: Success confirmation
  * Trigger point: "Delete" button click on menu row listing

## 6. USER FLOWS
* Login Flow
  * Start state: Unauthenticated viewing `/login`
  * Steps in sequence: User inputs Email -> User inputs Password -> User clicks Sign in button
  * Decision points: Valid credentials (proceed) vs Invalid credentials (abort)
  * End state: Successful redirection to `/` (Dashboard) OR Red error banner shown
* Registration Flow
  * Start state: Unauthenticated viewing `/register`
  * Steps in sequence: User inputs Name -> User inputs Email -> User inputs Password -> User clicks Sign up button
  * Decision points: Valid account constraints (proceed) vs Invalid parameters (abort)
  * End state: Successful redirection to `/` (Dashboard) OR Red error banner shown
* Menu Cart Sequence
  * Start state: Authenticated Student viewing `/stalls/:id/menu`
  * Steps in sequence: User observes item list -> User increments quantity logic -> User clicks Add
  * Decision points: Cart conflict mismatch (abort) vs Clean add (proceed)
  * End state: Item persists to cart, numerical count on Navbar increments
* Checkout Confirmation Flow
  * Start state: Authenticated inside `/cart`
  * Steps in sequence: Review rendered CartItems -> Click Place Order
  * Decision points: Verification of deleted/unavailable tags (block checkout) vs Clean list (proceed)
  * End state: Screen routes to live generated `/orders/:id` page
* Owner Fulfillment Flow
  * Start state: Owner loaded `/owner`
  * Steps in sequence: View pending placed order -> Click "Start Prep" -> Click "Mark Ready" -> Click "Deliver"
  * Decision points: Current enum tracking value configures button layout conditionals
  * End state: Order card disappears or enters history, queue shifts parameters
* Admin Menu Management Flow
  * Start state: Admin loaded `/admin/menu`
  * Steps in sequence: Click "+ Add New Item" -> Input form criteria in Modal -> Submit Add logic -> Verify row rendered -> Click "Edit" on row -> Change parameters in Modal -> Submit Edit logic -> Click "Delete" on row -> Accept window confirm alert
  * Decision points: Window confirm logic
  * End state: Database records mapped sequentially

## 7. FORM STRUCTURES
* Login Form (`/login`)
  * Fields: Email (email format), Password (password format), Remember Me (checkbox)
  * Validation rules: Required constraints
  * Submission action: Invokes AuthContext `login` action
  * Error states: Red banner component displaying response strings at top of structural container
* Registration Form (`/register`)
  * Fields: Full Name (text format), Email (email format), Password (password format)
  * Validation rules: Required constraints
  * Submission action: Invokes AuthContext `register` action
  * Error states: Red banner component displaying response strings at top of structural container
* Add Item Form (`/admin/menu` Modal)
  * Fields: Name (text format), Price (number format), Category (select dropdown array), Available (checkbox boolean)
  * Validation rules: Required inputs, Minimum numeral value constraint `0` on Price criteria
  * Submission action: Dispatches `POST /admin/menu` action payload mapping
  * Error states: Standard window `alert()` logic implementation
* Edit Item Form (`/admin/menu` Modal)
  * Fields: Name (text format), Price (number format), Category (select dropdown array), Available (checkbox boolean)
  * Validation rules: Required inputs, Minimum numeral value constraint `0` on Price criteria
  * Submission action: Dispatches `PUT /admin/menu/:id` action payload mapping
  * Error states: Standard window `alert()` logic implementation

## 8. STATE MANAGEMENT
* Loading States
  * Where it appears: Login/Register form buttons, Dashboard array loaders, Owner/Admin loading screens, Cart Checkout button
  * What triggers it: Initial API endpoint calls (`GET`), form submission processing (`POST`)
  * What is displayed: Circular spinners replacing container targets, Button strings swapped to `"Authenticating..."`/`"Processing..."` and buttons locked
* Empty States
  * Where it appears: CanteenPage, StallMenuPage, CartPage, OwnerDashboard, AdminDashboard
  * What triggers it: API outputs evaluating to 0 length arrays or undefined objects
  * What is displayed: Icon structures paired with generic strings (`"No stalls are currently active in this canteen"`, `"Your cart is empty"`, `"No active orders right now"`)
* Error States
  * Where it appears: RegisterPage, LoginPage, StallMenuPage, CartPage, OrderStatusPage
  * What triggers it: REST API rejections (`catch` clauses) or 404 targets logic
  * What is displayed: Red colored component blocks, SVG icon vectors matched with strict font colored alert formatting.
* Success/Warning Banners
  * Where it appears: StallMenuPage, CartPage, OrderStatusPage
  * What triggers it: Logical validation mapping (mismatched canteen IDs, flag bool triggers), API response enumerators matching `"Ready"`/`"Delivered"`
  * What is displayed: Amber formatted boxes enforcing action correction, Emerald text boxes advising pickup logic, Confetti arrays verifying complete loops

## 9. PERMISSIONS & ROLES
* User roles: `student`, `stall_owner`, `admin`
* UI differences per role:
  * Student logic loads generic visual targets and cart interfaces
  * Stall Owner logic exposes routing links to direct `Stall Dashboard` targets
  * Admin logic exposes routing links to `Admin Panel`, enabling full data modifications strings mapping overrides constraints limits
* Access restrictions:
  * Role generic restrictions enforced: Non-authenticated profiles restrict to generic login loops (`/login`, `/register`)
  * `student` profile locked out of `/owner` and `/admin` paths
  * `stall_owner` profile locked out of `/admin` arrays routing paths

## 10. MEDIA & ASSETS
* Images:
  * Dynamic source layouts: Canteen covers, Stall thumbnails, Menu item thumbs
  * Static Placeholder fallbacks: `https://via.placeholder.com/800x600?text=Canteen`, `https://via.placeholder.com/150`, `https://via.placeholder.com/300?text=Food`
* Icons:
  * Inline SVG parameters mapping Heroicons sets (cart items, arrow indicators, trashcan targets, checkmarks validations, cross locks)
  * Emoji fallback parameters (`🎉`) matching loop completions logic strings
* Fonts:
  * Framework base generic definitions assumed via Tailwind class configurations mappings (`font-sans`)
* Color usage:
  * Emerald Primary Array: `#10b981`, `#059669`, `#047857` (Actionable combinations mappings)
  * Slate Base Framework Array: Ranges `#f8fafc` down mapping target string values to `#0f172a` (Base containers logic mappings formats)
  * Red Warning Parameter Array: `#ef4444`, `#b91c1c` (Errors array logic strings validation formats targets limits configurations)
  * Amber Conflict Array: `#f59e0b`, `#b45309` (Conflict mapping target values constraints mapping formatting parameters)

## 11. RESPONSIVENESS
* Breakpoints: Standard CSS configuration limits matched (`sm:`, `md:`, `lg:`)
* Layout changes across screen sizes:
  * Component array counts limit mapped rendering sizes mapping logic layout parameter from 1 column to scalable 3 columns maps arrays formats
  * Header configuration limits mapping username elements formatting parsing matching bounds format properties objects formatting mapping parameter layouts mapping limits
* Components that change behavior:
  * Cart structures mappings variables mapping format parameters layouts
  * Order status node structures layouts inputs

## 12. NAVIGATION LOGIC
* Page transitions: Inward `react-router-dom` Client Side rendering links universally.
* Conditional navigation:
  * After logging in successfully -> routes to `/`
  * After completing cart checkout success -> routes to new generated URL `/orders/:id`
* Redirects: Routes outside of Role restrictions trigger forceful `<Navigate to="/menu" />` or `/login` intercepts.
