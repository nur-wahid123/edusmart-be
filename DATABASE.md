# Database Setup & Migrations

## Setup Database

1. **Create PostgreSQL Database:**
```bash
psql -U postgres
CREATE DATABASE edusmart;
\q
```

2. **Configure Environment:**
Copy `.env.example` to `.env` and update database credentials:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=edusmart
```

## Migration Commands

### Initialize Database (Run Migrations)
```bash
yarn db:init
# or
yarn migration:run
```

This will create all tables in the database.

### Create New Migration
```bash
yarn migration:create src/migrations/MigrationName
```

### Generate Migration from Entity Changes
```bash
yarn migration:generate src/migrations/MigrationName
```

### Revert Last Migration
```bash
yarn migration:revert
```

## Migration Workflow

1. **First Time Setup:**
   ```bash
   # Run initial migration
   yarn db:init
   ```

2. **After Entity Changes:**
   ```bash
   # Generate migration from entity changes
   yarn migration:generate src/migrations/AddNewColumn
   
   # Review the generated migration file
   # Then run it
   yarn migration:run
   ```

3. **Manual Migration:**
   ```bash
   # Create empty migration
   yarn migration:create src/migrations/ManualMigration
   
   # Edit the migration file
   # Then run it
   yarn migration:run
   ```

## Notes

- Migrations are stored in `src/migrations/`
- Always review generated migrations before running
- Use `migration:revert` to undo the last migration if needed
- In production, set `synchronize: false` (already configured)
