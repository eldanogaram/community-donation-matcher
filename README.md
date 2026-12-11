# Community Donation Matcher

A React Native app for finding nearby shelter donation needs, backed by an Express API and PostgreSQL. The mobile app supports filtering by item, category, urgency, and distance, and includes a shelter management view.

## Requirements

- Node.js and npm
- PostgreSQL
- Expo Go for a physical device, or an iOS/Android simulator

## First-time setup

### 1. Create and seed the database

From the project root, create a database and apply the schema and sample data:

```bash
createdb community_donation_matcher
psql -d community_donation_matcher -f server/src/database/schema.sql
psql -d community_donation_matcher -f server/src/database/seed.sql
```

Run the seed once against an empty database. It inserts sample shelters and needs around Madrid.

### 2. Install and start the API

In a new terminal:

```bash
cd server
npm install
```

The API uses `DATABASE_URL` when it is set. Otherwise, it connects to the local PostgreSQL database `community_donation_matcher` using the current PostgreSQL user's defaults. If your local connection needs explicit credentials, start it with your connection string:

```bash
DATABASE_URL='postgresql://<user>:<password>@localhost:5432/community_donation_matcher' node src/index.js
```

The API listens on port `3001` by default. Check that it is up with:

```bash
curl http://localhost:3001/api/health
```

Expected response: `{"status":"ok"}`.

### 3. Install and start the mobile app

In another terminal:

```bash
cd mobile
npm install
```

Create `mobile/.env` with the API address Expo should use:

```env
EXPO_PUBLIC_API_URL=http://<host>:3001/api
```

Choose `<host>` for where the app is running:

| Target | Host value |
| --- | --- |
| iOS simulator | `localhost` |
| Android emulator | `10.0.2.2` |
| Physical device using Expo Go | Your computer's LAN IP, such as `192.168.1.25` |

For a physical device, keep the phone and development machine on the same Wi-Fi network. The API binds to `0.0.0.0`, so it can accept connections from the LAN; allow incoming connections through the computer's firewall if prompted.

Start Expo from the `mobile` directory:

```bash
npm start -- --clear
```

Scan the QR code with Expo Go, or use `npm run ios` / `npm run android` when a simulator or emulator is available. If you change `.env`, restart Expo so the updated public variable is included in the bundle.

## Running it day to day

Keep PostgreSQL, the API, and Expo running in separate terminals. Start the API with `node src/index.js` from `server`, then start Expo with `npm start` from `mobile`.

The sample records are in Madrid. If the device reports a different location, the app may correctly show no nearby needs; move the simulator location to Madrid or expand the search radius to see the seed data.

To add repeatable test records around Guadalajara, run this optional seed from the project root:

```bash
psql -d community_donation_matcher -f server/src/database/seed_guadalajara.sql
```

The Guadalajara records are clearly labeled as test shelters and are safe to seed more than once. Several are near Tesistan, Zapopan (around `20.744, -103.440`) and should appear with the default 10 km radius. The central Guadalajara test location is farther away and may require a larger radius.

## Benchmark

With the API running on port `3001`, run the included search benchmark from the project root:

```bash
node server/src/scripts/benchmark.js
```

To target a different API URL, set `API_BASE_URL`, for example:

```bash
API_BASE_URL=http://localhost:3010/api node server/src/scripts/benchmark.js
```