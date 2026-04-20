# 🌾 Farm to Grocer

A B2B marketplace connecting local farmers directly with grocery stores, restaurants, and food businesses.

> **Note**: This project follows the **Agentic AI Foundation Standard**. The `AGENTS.md` file contains the complete system specification and source code templates for seamless AI-assisted maintenance and regeneration.

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- Stripe account (test mode)
- Resend account

### Setup

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd farm-to-grocer
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys
   ```

3. **Start backend**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

4. **Start frontend** (new terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. **Open browser**
   - Frontend: [http://localhost:5173](http://localhost:5173)
   - API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Docker Setup

```bash
docker-compose up --build
```

## 📋 Features

### For Farmers

- Product catalog management
- Inventory tracking
- Order management dashboard
- Revenue from direct sales

### For Grocers

- Browse local farms
- Search and filter products
- Multi-farm shopping cart
- Order history and tracking

## 🔧 API Endpoints

| Method | Endpoint                | Description             |
| ------ | ----------------------- | ----------------------- |
| POST   | /auth/register          | Register new user       |
| POST   | /auth/login             | Login user              |
| GET    | /products               | List all products       |
| POST   | /products               | Create product (farmer) |
| GET    | /orders                 | List orders             |
| POST   | /orders                 | Create order (grocer)   |
| POST   | /payments/create-intent | Create payment intent   |

## 💳 Test Cards

| Card Number         | Result   |
| ------------------- | -------- |
| 4242 4242 4242 4242 | Success  |
| 4000 0000 0000 0002 | Declined |

## 📄 License

MIT
