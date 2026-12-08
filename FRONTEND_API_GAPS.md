# EasyMart Frontend API & Security Gaps Report

This document records all missing backend APIs, response format mismatches, and server-side authorization gaps observed while inspecting the existing Express/MongoDB backend (`app.js`, `routes/`, `controllers/`, `middleware/`, `models/`). Per project rules, no backend files were modified.

---

## 1. Critical Server-Side Authorization Gaps

### Product & Category Write Endpoints Lack Auth/Admin Protection
- **Observed in:** `routes/product-routes.js` & `routes/category-routes.js`
- **Affected endpoints:**
  - `POST /store/product/add/`
  - `PUT /store/product/update/:id`
  - `DELETE /store/product/delete/:id`
  - `POST /categories/add`
  - `PUT /categories/update/:id`
  - `DELETE /categories/delete/:id`
- **Issue:** None of these mutating routes apply `authMiddleware.protect` or `adminMiddleware`. Any unauthenticated caller hitting those URLs directly can create, update, or delete products and categories.
- **Frontend Status:** The EasyMart React Admin Dashboard protects `/admin/products` using server-verified `role === "admin"`, and displays a clear notice warning administrators that server-side route protection must still be added on the backend.

---

## 2. Missing Backend Endpoints & Features

### A. JSON Authentication & User Profile Endpoints
- **Missing:**
  - `GET /auth/me` (JSON current-user endpoint returning `{ _id, name, email, role, is_verified, createdAt }`)
  - JSON response modes on `POST /auth/login`, `POST /auth/register`, `POST /auth/forgot-password`, `POST /auth/change-password`, and `POST /logout`
  - `GET /auth/csrf-token`
  - `PUT /auth/profile` (Edit Profile)
- **Current Workaround / Gap:** `client/src/services/authService.js` bridges cleanly with the existing HBS HTML routes (`/login`, `/register`, `/forgot-password`, `/auth/change-password`, `/dashboard`, `/logout`) using CSRF extraction and checks trusted admin role via `GET /order/admin/all?page=1&limit=1`. Profile editing is marked unavailable until `PUT /auth/profile` is added.

### B. Wishlist APIs
- **Missing:** No Wishlist schema, controller, or `/wishlist` routes exist in the backend.
- **Frontend Status:** `/wishlist` and product wishlist buttons clearly inform the user that server-side Wishlist persistence is pending backend implementation.

### C. Admin User Management APIs
- **Missing:** No routes exist to list users, inspect user order counts, update user roles (`user`/`admin`), or block/unblock user accounts (`is_active`).
- **Frontend Status:** `/admin/users` displays a clear unavailable state instead of fabricating user tables or permissions.

### D. Coupons & Discounts APIs
- **Missing:** No Coupon model, discount calculation, or `/coupons` CRUD/validation routes exist on the backend. `orderController.js` sets `totalAmount = subtotal` directly.
- **Frontend Status:** `/admin/coupons` and checkout discount fields omit fake promotional codes and document this gap clearly.

### E. Product File / Image Upload API
- **Missing:** No multipart upload (`multer`) or cloud media upload route exists; `models/productModel.js` stores `image` strictly as a required URL `String`.
- **Frontend Status:** `/admin/products` accepts a product Image URL with live preview and fallback artwork handling (`ProductImage.jsx`). Also note some existing database documents contain placeholder `https://example.com/...` URLs which trigger the UI fallback seamlessly.

### F. Online Payment Gateway Integration
- **Observed in:** `controllers/orderController.js` line 55
- **Issue:** `placeOrder` rejects any `paymentMethod` other than `"COD"` (`400 Only Cash on Delivery is currently supported`).
- **Frontend Status:** `/checkout` enables Cash on Delivery (`COD`) and marks Online Payment as unavailable.

### G. Server-Side Search, Reviews, Ratings, Newsletter & Order Analytics Aggregation
- **Missing:**
  - No `GET /store/product/search` or paginated/filtered query parameters on `GET /store/product/get`
  - No Product Reviews / Ratings model or endpoints
  - No Newsletter subscription endpoint
  - No dedicated `/order/admin/stats` aggregation endpoint (`GET /order/admin/all` caps `limit` at `100`)
- **Frontend Status:** Global search filters and debounces over loaded `/store/product/get` catalog data; `/admin` computes overview KPIs from real `/order/admin/all?page=1&limit=100` and `/store/product/get` responses (noting the 100-order window when total > 100).

---

## 3. Existing Backend Quirks Observed

1. **`tests/order.test.js` Route Prefix Mismatch:** `app.js` mounts `orderRouter` at `/order`, while `tests/order.test.js` sends requests to `/orders`.
2. **`addressController.js` Default `addressType` Casing:** `addressController.js` defaults `addressType` to lowercase `"home"`, while `models/addressModel.js` enforces enum `["Home", "Work", "Other"]`. Frontend address forms always submit capitalized `"Home"`, `"Work"`, or `"Other"`.
3. **Cart `updateCartItem` Strict Integer & 403 Status:** `controllers/cartController.js` requires `quantity` to be a strict JS integer and returns `403` (instead of `404`) when cart or item is not found. Also `DELETE /cart/remove/:userId/:itemId` expects `cart.user` + `item._id`, which `CartContext` tracks from `GET /cart` and `POST /cart/add`.
4. **MongoDB Transactions in `addressController.js` & `orderController.js`:** `addAddress`, `placeOrder`, `cancelOrder`, and `updateOrderStatus` use `mongoose.startSession()` transactions, requiring a MongoDB replica set (such as MongoDB Atlas).
