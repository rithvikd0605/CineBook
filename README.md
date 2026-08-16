# 🎬 CineBook — Movie Ticket Booking System

A full-stack ticket booking platform with Spring Boot backend, React frontend, Redis seat locking, and RabbitMQ async payment processing.

---

## 🏗️ Architecture

```
React Frontend (port 3000)
        ↓  API calls
Spring Boot (port 8080)
        ↓
  ┌─────┼──────┐
MySQL  Redis  RabbitMQ
       (seat  (payment
       locks)  queue)
```

**Backend:** Spring Boot 3, Spring Security + JWT, JPA/Hibernate, MySQL  
**Frontend:** React 18, React Router 6, Axios, Glassmorphism dark UI  
**Infra:** Redis (seat locks), RabbitMQ (async payment), Docker Compose  

---

## 🚀 Quick Start

### Prerequisites
- Docker and Docker Compose installed
- Ports 3000, 8080, 3306, 6379, 5672, 15672 available

### Run Everything

```bash
# 1. Extract the zip (if not done)
unzip MovieTicketBooking.zip
cd MovieTicketBooking

# 2. Build and start all services (first build: 5–10 min)
docker compose up --build -d

# 3. Watch logs until you see "Started TicketBookingApplication"
docker compose logs -f app

# 4. Open the app
open http://localhost:3000
```

### Stop Everything
```bash
docker compose down          # stop containers
docker compose down -v       # stop + delete all data volumes
```

---

## 🔑 Default Login Credentials

| Role  | Email                          | Password    |
|-------|-------------------------------|-------------|
| Admin | admin@ticketbooking.com       | Admin@1234  |
| User  | user@ticketbooking.com        | User@1234   |

---

## 🗺️ URLs

| Service        | URL                              |
|----------------|----------------------------------|
| Frontend       | http://localhost:3000             |
| Backend API    | http://localhost:8080/api         |
| RabbitMQ UI    | http://localhost:15672  (ticketuser/ticketpass) |
| MySQL          | localhost:3306  (ticketuser/ticketpass) |

---

## 📋 How to Use

### As a User
1. Go to `http://localhost:3000/browse` — browse events
2. Click any event → see upcoming shows
3. Click **Select Seats** → interactive seat map
4. Click an available (green) seat → **Confirm Booking**
5. Booking goes `PENDING` → RabbitMQ processes payment → becomes `CONFIRMED`
6. View all your bookings at `/bookings`

### As Admin
1. Login with admin credentials
2. **Admin → Events** — Create events, set poster URL, publish/unpublish
3. **Admin → Venues** — Add cinemas with rows × seats (auto-generates seat map)
4. **Admin → Shows** — Schedule a show by selecting event + venue + date + price
5. **Admin → Dashboard** — Analytics: revenue, bookings, top events

---

## 🛠️ Development (without Docker)

### Backend
```bash
# Requires: Java 17+, MySQL running locally, Redis, RabbitMQ
./mvnw spring-boot:run
```

### Frontend
```bash
cd frontend
npm install
npm run dev   # starts on http://localhost:3000, proxies /api → localhost:8080
```

---

## 🏗️ Key Features
- **JWT Authentication** — role-based (ADMIN / USER)
- **Redis Seat Locking** — prevents double-booking via atomic locks
- **RabbitMQ Payments** — async payment processing with 95% simulated success rate
- **Rate Limiting** — 60 req/min per IP
- **Seat Map** — visual grid with available/booked/locked states
- **Admin CRUD** — full management of events, venues, shows
- **Analytics Dashboard** — revenue, booking counts, top events
