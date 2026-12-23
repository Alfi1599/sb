# Sundaram Bakery – Production Starter

This is the first backend + integration foundation for the existing React heritage website.
The first release is **informational + WhatsApp enquiries**. Checkout and payment processing are intentionally not implemented.

## Important before going live
- Replace every sample product, price, branch address, phone number, opening hour and story with details confirmed by the bakery.
- The original React file contains a demo PIN in browser code. Do not deploy that admin login. Use the Flask login in this starter.
- Configure a real WhatsApp business number for each branch.
- Add HTTPS, database backups, rate limiting, monitoring and production secrets before public launch.
- Have the business owner review customer data collection and privacy wording.

## Backend setup
1. Install Python 3.11+ and MySQL 8+.
2. `cd backend`
3. Create and activate a virtual environment.
4. `pip install -r requirements.txt`
5. Copy `.env.example` to `.env` and set strong random secrets and your MySQL URL.
6. Create the MySQL database/user using `database/schema.sql`.
7. Set up migrations:
   - `flask db init`
   - `flask db migrate -m "initial schema"`
   - `flask db upgrade`
8. Create the owner account (use a terminal session; never put the password in source code):
   - Linux/macOS: `export OWNER_USERNAME=owner`
   - Linux/macOS: `export OWNER_PASSWORD='a-long-unique-password'`
   - `python -m app.seed_admin`
9. Start locally: `python run.py`
10. Check `http://127.0.0.1:5000/api/health`.

## Frontend integration
- Copy `frontend/src/services/api.js` and `whatsapp.js` into your React/Vite app.
- Set `VITE_API_BASE_URL` to your deployed API base plus `/api`.
- `BranchMenuExample.jsx` demonstrates branch selection, branch-specific prices/availability and WhatsApp enquiries.
- Adapt your current product cards to use API data instead of `INITIAL_PRODUCTS`.

## API overview
- `GET /api/branches`
- `GET /api/menu?branch_id=1`
- `GET /api/reviews` (approved reviews only)
- `POST /api/reviews` (new reviews require moderation)
- `POST /api/enquiries`
- `POST /api/analytics/events`
- `POST /api/admin/login`
- `POST /api/admin/branches` (owner)
- `POST /api/admin/products` (owner)
- `PATCH /api/admin/branch-products/{id}` (owner or assigned branch manager)
- `GET /api/admin/analytics` (owner)

## Current limitations
This is a starter foundation, not a fully audited production system. Add rate limiting, CSRF strategy appropriate to the chosen auth mode, stronger schema validation, audit logs, image upload service, email alerts, review moderation endpoints, admin UI, automated tests and deployment configuration before launch. The sample admin endpoints are a foundation and should be security-reviewed before real customer data is collected.
