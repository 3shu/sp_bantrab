# Installation Guide

## Prerequisites

- Node.js >= 18.x
- npm >= 9.x
- MySQL >= 8.0

## Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

```bash
cp .env.example .env
```

Edit `.env` with your database credentials:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=bantrab_rules_engine
```

### 3. Create Database

```bash
mysql -u root -p
```

```sql
CREATE DATABASE bantrab_rules_engine CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bantrab_rules_engine;
```

### 4. Run Schema

```bash
mysql -u root -p bantrab_rules_engine < database/schema.sql
```

### 5. Start Application

Development mode:
```bash
npm run start:dev
```

Production mode:
```bash
npm run build
npm run start:prod
```

### 6. Verify Installation

Open browser: `http://localhost:3000/api/docs`

You should see Swagger documentation.

### 7. Test API

```bash
curl http://localhost:3000/api/v1/rules/evaluate/statistics
```

Expected response:
```json
{
  "totalRules": 0,
  "activeRules": 0,
  "inactiveRules": 0,
  "totalSystems": 3,
  "totalActions": 4
}
```

## Troubleshooting

### MySQL Connection Error
- Verify MySQL is running: `mysql -u root -p`
- Check credentials in `.env`
- Ensure database exists

### Port 3000 Already in Use
Change port in `.env`:
```env
PORT=3001
```

### TypeScript Errors
```bash
npm run build
```

If errors persist, delete `node_modules` and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

1. Review `/docs/ARCHITECTURE.md` for technical details
2. See `/docs/EXAMPLES.md` for API usage examples
3. Import sample data (optional)
4. Configure authentication (if needed)
5. Integrate with existing systems
