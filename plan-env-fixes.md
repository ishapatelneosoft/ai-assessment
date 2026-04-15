Plan:
1. Load `.env` at process startup with `dotenv`.
2. Require `JWT_SECRET`, `DB_PASSWORD`, and `API_KEY` from environment variables only.
3. Move non-secret deployment settings in `server.js` to env-backed config where practical: `DB_HOST`, `DB_USER`, `DB_NAME`, `MONGO_URI`, and `PORT`.
4. Stop exposing secrets through `/config` and startup logs.
5. Replace direct SQL string interpolation in `server.js` with parameterized queries.
6. Hash newly stored passwords and compare login passwords with bcrypt.

Security issues found in `server.js`:
- Hardcoded `JWT_SECRET`, `DB_PASSWORD`, and `API_KEY`.
- `/config` exposes JWT secret, API key, and DB password.
- Startup log prints the API key.
- SQL injection in `/users/:id` and `/login`.
- Plaintext password storage and comparison.
- Authentication middleware allows invalid or missing tokens through.
- Wildcard CORS policy allows any origin.
- MongoDB URI, DB host/user/name, and port are hardcoded.
- Database connection errors hide useful operational detail.
- Duplicate `/unused` route and `/bug` can leave requests hanging.
- Deprecated/insecure dependency usage exists around `request` and old Express/Mongoose options.
