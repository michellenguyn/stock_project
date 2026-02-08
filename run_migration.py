import os
import psycopg2
from dotenv import load_dotenv

load_dotenv()

def run_migration():
    # Construct connection string for Supabase Postgres
    # Host: db.<project_ref>.supabase.co
    project_ref = "qrdevbfcljnswnutdfbr"
    password = os.environ.get("SUPABASE_DB_PASSWORD")
    conn_str = f"postgresql://postgres:{password}@db.{project_ref}.supabase.co:5432/postgres"

    print("Connecting to database...")
    try:
        conn = psycopg2.connect(conn_str)
        conn.autocommit = True
        cur = conn.cursor()

        migration_path = "db_migration/001_init_schema.sql"
        print(f"Reading migration file: {migration_path}")
        with open(migration_path, "r") as f:
            sql = f.read()

        print("Executing migration...")
        # Split by semicolon to execute multiple statements if needed, 
        # but psycopg2 can often handle the whole block if no special transaction logic is needed.
        cur.execute(sql)
        print("Migration successful!")

        cur.close()
        conn.close()
    except Exception as e:
        print(f"Error running migration: {e}")

if __name__ == "__main__":
    run_migration()
