# 🔥 KDS — Restaurant Kitchen Display System

A production-quality, real-time Kitchen Display System (KDS). Waiters place
orders from a phone/tablet; the kitchen sees them **instantly**, with no page
refresh, via WebSockets.

- **Backend:** Django 5 + Django REST Framework + Django Channels (WebSockets)
- **Frontend:** React 18 (Vite)
- **Database:** SQLite (drop-in swappable for MySQL)
- **Real-time layer:** Redis (Channels channel layer)
- **Auth:** Django token authentication with role-based permissions (Admin / Captain / Kitchen)

---

## 1. Architecture Overview

```
kds-project/
├── backend/                    # Django + DRF + Channels API
│   ├── kds_backend/             # Project settings, URLs, ASGI/WSGI, pagination
│   ├── apps/
│   │   ├── accounts/            # Custom User model, roles, auth endpoints
│   │   ├── restaurant/          # Tables, Categories, Menu Items (master data)
│   │   └── orders/               # Orders, OrderItems, WebSocket consumer & routing
│   ├── manage.py
│   └── requirements.txt
│
└── frontend/                   # React (Vite) SPA
    └── src/
        ├── api/                  # Axios API modules (auth, restaurant, orders)
        ├── context/              # AuthContext (session state)
        ├── routes/               # ProtectedRoute (role-based guarding)
        ├── hooks/                 # useKitchenSocket (WebSocket), useElapsedTime
        ├── components/            # Navbar, Sidebar, OrderCard, Modal
        └── pages/
            ├── LoginPage
            ├── WaiterOrderPage       # Order creation screen
            ├── KitchenDisplayPage    # 3-column real-time board
            └── admin/                # Admin dashboard (Tables, Menu, Staff, History, Analytics)
```

### Data model

```
User (accounts.User)          Table            Category
 ├─ role: ADMIN|CAPTAIN|       ├─ number         ├─ name
 │        KITCHEN               ├─ capacity        ├─ display_order
 └─ phone_number                └─ is_active        └─ is_active

MenuItem                       Order                          OrderItem
 ├─ category → Category         ├─ table → Table (nullable)     ├─ order → Order
 ├─ name, price, description    ├─ captain → User (nullable)     ├─ menu_item → MenuItem
 ├─ image                       ├─ captain_name (snapshot)        ├─ item_name  (snapshot)
 ├─ is_veg                      ├─ source: DINE_IN|PARCEL|         ├─ price     (snapshot)
 └─ is_available                │           SWIGGY|ZOMATO          ├─ quantity
                                 ├─ status: RUNNING|COMPLETED|      └─ notes
                                 │           CANCELLED
                                 ├─ notes
                                 └─ created_at / completed_at / cancelled_at
```

`OrderItem` snapshots the menu item's name and price at order time, so
historical orders stay accurate even if you later edit or delete a menu item.

### Real-time flow

1. Waiter submits an order → `POST /api/orders/`.
2. The server creates the `Order` + `OrderItem`s, then broadcasts an
   `order_created` event to the `kitchen_updates` Channels group (backed by Redis).
3. Every connected Kitchen Display Screen (WebSocket client at
   `ws://<host>/ws/kitchen/?token=<auth_token>`) receives the event and
   inserts the new order card — **no refresh needed**.
4. When Kitchen staff click **Complete** or **Cancel**
   (`POST /api/orders/{id}/complete/` or `/cancel/`), the server updates the
   order and broadcasts `order_updated`, which every connected screen uses to
   move the card into the correct column live.

---

## 2. Prerequisites

- Python 3.11+
- Node.js 18+
- Redis server (required for the WebSocket channel layer)

Install Redis:
- macOS: `brew install redis && brew services start redis`
- Ubuntu/Debian: `sudo apt install redis-server && sudo systemctl start redis-server`
- Windows: use WSL, or Docker: `docker run -p 6379:6379 redis`

---

## 3. Backend Setup

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

pip install -r requirements.txt

cp .env.example .env            # then edit values as needed (SECRET_KEY, REDIS_URL, etc.)

python manage.py migrate
python manage.py seed_demo      # creates demo users, tables, categories & menu items
```

### Run the backend (ASGI server, required for WebSockets)

```bash
daphne -b 0.0.0.0 -p 8000 kds_backend.asgi:application
```

> `python manage.py runserver` also works for HTTP+WebSocket in Django 5 with
> Channels installed, but **daphne is recommended for production-like behavior**.

The API is now live at `http://127.0.0.1:8000/api/` and the Django admin at
`http://127.0.0.1:8000/admin/`.

### Demo accounts (created by `seed_demo`)

| Role           | Username  | Password    |
|----------------|-----------|-------------|
| Admin          | admin     | admin123    |
| Captain/Waiter | captain1  | captain123  |
| Captain/Waiter | captain2  | captain123  |
| Kitchen Staff  | kitchen1  | kitchen123  |

---

## 4. Frontend Setup

```bash
cd frontend
npm install

cp .env.example .env            # confirm API_BASE_URL / WS_BASE_URL match your backend

npm run dev
```

The app runs at `http://localhost:5173`.

- Log in as `captain1` → redirected to **New Order** screen.
- Log in as `kitchen1` → redirected to **Kitchen Display**.
- Log in as `admin` → redirected to the **Admin Dashboard**.

Open the Kitchen Display in one browser tab (as `kitchen1`) and the Order
screen in another (as `captain1`) to see orders appear live, with no refresh.

---

## 5. REST API Reference

All endpoints are namespaced under `/api/`. Authenticated requests must send
`Authorization: Token <token>`.

### Auth
| Method | Endpoint              | Description                        |
|--------|------------------------|-------------------------------------|
| POST   | `/api/auth/login/`     | Returns `{ token, user }`          |
| POST   | `/api/auth/logout/`    | Invalidates the current token      |
| GET    | `/api/auth/me/`        | Current user's profile             |
| GET    | `/api/auth/captains/`  | List active captains (for dropdown)|
| CRUD   | `/api/auth/users/`     | Admin-only staff management         |

### Restaurant master data
| Method | Endpoint                | Notes                                  |
|--------|--------------------------|------------------------------------------|
| CRUD   | `/api/tables/`           | Read: any staff. Write: Admin only.      |
| CRUD   | `/api/categories/`       | Read: any staff. Write: Admin only.      |
| CRUD   | `/api/menu-items/`       | Supports image upload (multipart).       |

### Orders
| Method | Endpoint                          | Notes                                   |
|--------|-------------------------------------|--------------------------------------------|
| GET    | `/api/orders/`                     | Filters: `status`, `source`, `table`, `search`, `date_from`, `date_to`, `page_size` |
| POST   | `/api/orders/`                     | Captain/Admin only. Creates order + items.  |
| POST   | `/api/orders/{id}/complete/`       | Kitchen/Admin only.                         |
| POST   | `/api/orders/{id}/cancel/`         | Kitchen/Admin only.                         |
| GET    | `/api/orders/analytics/`           | Aggregate stats (revenue, top items, etc.) |

### WebSocket
```
ws://<host>/ws/kitchen/?token=<auth_token>
```
Emits: `{"event": "order_created", "order": {...}}` and
`{"event": "order_updated", "order": {...}}`.

---

## 6. Switching from SQLite to MySQL

In `backend/kds_backend/settings.py`, replace the `DATABASES` block with the
MySQL configuration commented directly below it, install `mysqlclient`
(`pip install mysqlclient`), set the corresponding environment variables, and
re-run `python manage.py migrate`.

---

## 7. Production Notes

- Set `DJANGO_DEBUG=False` and a strong `DJANGO_SECRET_KEY` in `.env`.
- Run behind `daphne`/`uvicorn` with a reverse proxy (Nginx) that also proxies
  WebSocket upgrade requests to `/ws/`.
- Serve the built frontend (`npm run build` → `frontend/dist/`) as static
  files via Nginx or any static host, pointed at your deployed API/WS URLs.
- Use a managed Redis instance for the channel layer in production.
