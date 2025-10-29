# School ID Backend with RBAC

1. Copy `.env.example` to `.env` and provide DB & JWT values.
2. `npm install`
3. Start MySQL and create DB from .env DB_NAME
4. `npm run seed`  -> creates sample school and users
5. `npm run dev`

Default seeded users:
- admin@system.com / supersecret  (super_admin)
- principal@demo.com / schoolpass (school_admin)
- staff@demo.com / staffpass (staff)
