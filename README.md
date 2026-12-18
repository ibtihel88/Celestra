# Celestra — AR Smart Retail Interactive Shopping Experience

**Celestra** is a smart furniture retail platform designed to close the **sensory gap** between static 2D catalogs and physical showrooms by combining interactive e-commerce, 3D/AR spatial visualization, a conversational AI assistant, and an administrative management dashboard.

## Overview

Conventional online furniture shopping often suffers from static product presentation, buyer hesitation around scale and room fit, and high return rates. Celestra addresses these challenges across customer and admin workflows:

- **Interactive E-Commerce Storefront:** Browse curated collections (such as *Woven Roots*, *Silent Canvas*, and *Terra & Tides*), explore product categories, save items to a wishlist, adjust cart quantities, apply coupons, and complete orders.
- **3D Preview & WebAR Room Placement:** Inspect interactive 3D furniture models and scan QR codes to project furniture into real-world spaces via mobile AR / WebAR and ARCore.
- **Conversational AI Assistant:** Powered by the **Gemini API** to guide shoppers on styles, collections, delivery, and order support.
- **Admin & Operations Dashboard (`Celestra! Dashboard`):** Monitor global statistics, manage users and roles, oversee inventory, manage coupons and campaigns, track delivery, and update order statuses.

## Key Features

### Storefront & Customer Journey
- **Navigation & Discovery:** Access *Home*, *Catalog*, *About*, *Contact*, *Collections*, search, wishlist, cart, and profile, along with collection overviews (product count, materials, and style tags).
- **Authentication & Profile:** Sign up, sign in, and manage the user profile, including order history (`My Orders`), order cancellation, and saved addresses (`My Addresses`).
- **Wishlist, Cart & Checkout:** Move wishlist items to the cart, update quantities and totals, apply coupons, and complete checkout with *Stop Desk* or *Home* delivery and *Cash on Delivery* or *BaridMob* payment options.
- **3D & AR Product Experience:** View furniture in 3D, check dimensions and specs, and scan QR codes to preview scale and placement in the room.

### Admin Dashboard (`Celestra! Dashboard`)
- **Global System Statistics:** Overview metrics for Total Users, Total Products, Total Orders, and Total Revenue.
- **User & Role Management:** Browse *Customers* and *Admins*, inspect user details and addresses, and manage account status.
- **Operations & Commerce Modules:** Dedicated sections for **Stock Dashboard** (*Manage Products*, *Manage Inventory*), **Marketing Dashboard** (*Create coupon code*, *Manage promotions*, *View campaign analytics*), **Delivery Dashboard**, and **Orders** (review order items/notes and update order statuses such as *Created*, *Paid*, *Preparing*, *Shipped*, *Delivered*, *Canceled*, and *Refunded*).

## Architecture & Tech Stack

- **Backend & Data Management:** Built with **Python** and **Django** to handle core business logic, server-side operations, and security, paired with a **REST API** for client-server communication and **PostgreSQL** as the relational database for users, catalog data, and transactions.
- **Frontend & UX:** Web interfaces built with **HTML5**, **CSS3**, and **JavaScript** for dynamic storefront and dashboard interactions, alongside **Flutter** for the cross-platform mobile application experience.
- **AR & Conversational AI:** Combines **WebAR** (browser-based AR via QR codes and cloud-hosted 3D models) and **ARCore** for motion tracking and spatial placement, integrated with the **Gemini API** for real-time conversational assistance.

## Development Workflow

1. **Inception:** Scope definition, business case, core user requirements, functional specifications, and Use Case Diagrams.
2. **Elaboration:** System baseline, interactive interface design, and System Sequence Diagrams (SSD).
3. **Construction Phase A:** Internal logic, participating classes, sequence diagrams, and navigation diagrams.
4. **Construction Phase B:** Implementation and Design Class Diagrams mapped to Django and PostgreSQL to build the system architecture and codebase.

## Future Work

- **Whole-Room AI Styling & Multi-Product Projection:** Decorating an entire room and visualizing multiple 3D furniture models simultaneously with AI assistance.
