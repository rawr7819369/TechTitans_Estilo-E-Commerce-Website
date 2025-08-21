# Project Todo List

## Customer/Buyer Site (User-Facing)

### 1. Home Page & Discovery
- [x] Visually appealing landing page with dynamic content (promotions, new arrivals, popular products).
- [x] Clear navigation to product categories, search, login, cart.

### 2. User Management
- [x] **Registration/Login**: Secure sign-up and authentication for customer accounts (Firebase Email/Password integrated).
- [x] User Profile: View/edit personal information, shipping addresses, billing details.
- [x] Wishlist/Favorites: Ability to save products for later viewing or purchase.
- [x] Notifications: Alerts for order status, promotions, etc. (Implemented via Toasts).

### 3. Product Catalog & Search
- [x] Product Listing Page: Displays all available products.
- [x] Search Functionality: Ability to search for products by keywords.
- [x] Filtering Options: Filter products by categories, price range, attributes (e.g., size, color).
- [x] Sorting Options: Sort products by price, name, popularity, newness.
- [x] **Product Details Page:**
    - [x] Comprehensive product information, multiple images/videos.
    - [x] Detailed description, specifications, and pricing.
    - [x] "Add to Cart" button.

### 4. Cart & Checkout
- [x] Add to Cart Functionality: Adds selected product to the shopping cart.
- [x] View Cart Page: Displays all items in the cart, allows quantity adjustment, removal of items, and shows subtotal.
- [x] Checkout Process: Step-by-step flow (e.g., Shipping Information, Payment Information, Order Review).
- [x] Payment Integration: Secure processing (simulated integration with Credit Card and COD).

### 5. Order History & Tracking
- [x] Customers can view a list of their past orders.
- [x] Ability to view details of each order, including items purchased, total cost, and current status.
- [x] Order tracking (simulated).

### 6. Customer Support/Contact
- [x] Ways for customers to contact support (e.g., contact form).
- [x] FAQs Page.

### 7. Review & Rating System
- [x] Customers can submit reviews and ratings for purchased products.

---

## Admin Dashboard (Back-Office)

### 1. Admin Authentication
- [x] Admin Login: Secure access for platform administrators.
- [x] Role-Based Access Control (RBAC).

### 2. Product Management
- [x] Add Product Functionality: Forms to input product details (name, description, price, categories, images, stock).
- [x] Edit Product Functionality: Modify existing product details.
- [x] Delete Product Functionality: Remove products from the catalog.
- [x] Product Status Management: Active, inactive, out of stock.

### 3. Order Management
- [x] View All Orders: List of all customer orders.
- [x] Order Details View: Comprehensive view of each order.
- [x] Update Order Status: (Pending, Processing, Shipped, Delivered, Cancelled).
- [x] Print Invoices/Packing Slips.
- [x] Manage Returns/Refunds.

### 4. Inventory Management
- [x] Track stock levels for all products.
- [x] Low stock alerts.

### 5. User Management
- [x] Manage customer accounts (view, edit, suspend).
- [x] Manage admin accounts (view, add, edit, delete).

### 6. Sales & Analytics Reports
- [x] Access sales data and revenue.
- [x] Product performance reports.
- [x] Customer insights.

### 7. Content Management System (CMS)
- [x] Manage static pages (About Us, Contact, FAQs, Privacy Policy).
- [x] Manage promotions, banners, and homepage content.

### 8. Settings & Configuration
- [x] Manage platform-wide settings (currency, shipping options, payment options).

### 9. Notification Management
- [x] Configure and send automated notifications (e.g., order confirmation emails). (Out of Scope for now)

### 10. Audit Trail
- [x] Track admin activities (log of changes, security monitoring). (Out of Scope for now)

---

## Core Application Architecture

### 1. System Design
- [x] Firebase Project Setup (Initial config created).
- [x] Modular design for scalability.
- [x] API Communication: Internal APIs for module interaction.
- [x] Database Design: Optimized schema for performance and scalability.

### 2. Deployment & Maintenance
- [x] Deployment Strategy (staging, production).
- [x] Continuous Integration/Continuous Deployment (CI/CD).
- [x] Backup & Recovery Plan.
- [x] Security Measures (encryption, CSRF protection, XSS prevention).
