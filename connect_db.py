import sqlite3
import os
from datetime import datetime

# Path to the SQLite database.
# In the Web App, this is configured via SQLITE_DB_PATH.
# Locally in VS Code, it is generated at the project root as 'sqlite.db'.
DB_PATH = os.environ.get("SQLITE_DB_PATH", "sqlite.db")

def get_connection():
    """Establishes a connection to the SQLite database."""
    return sqlite3.connect(DB_PATH)

def handle_sqlite_error(e):
    """Diagnoses common SQLite issues and gives friendly local troubleshooting steps."""
    error_msg = str(e)
    print(f"❌ Database error encountered: {error_msg}")
    
    if "malformed" in error_msg.lower():
        print("\n" + "="*72)
        print("❗ DETECTED MALFORMED/CORRUPTED SQLITE DATABASE FILE")
        print("="*72)
        print("Why did this happen?")
        print(" 1. The 'sqlite.db' file was transferred, downloaded or checked into Git")
        print("    in TEXT mode instead of BINARY mode, altering its internal byte format.")
        print(" 2. A previous database write transaction was forcibly interrupted or locked.")
        print("\n💡 STEP-BY-STEP FIX LOCALLY IN VS CODE:")
        print("-" * 72)
        print(" 1. Close any running servers or database client extensions.")
        print(" 2. Delete the corrupted database file from your project folder:")
        print(f"    👉 Delete: '{DB_PATH}'")
        print(f"    👉 Delete: '{DB_PATH}-journal' (if present)")
        print("\n 3. Build a fresh, healthy SQLite database automatically by running:")
        print("    👉 npx drizzle-kit push --config=src/db/drizzle.config.ts")
        print("    (Or simply start the local webserver using 'npm run dev' to auto-initialize).")
        print("\n 4. Run 'python connect_db.py' again. It will connect to the healthy database!")
        print("="*72 + "\n")

def ensure_tables_exist():
    """Checks if database tables exist and automatically creates/seeds them if missing.
    This guarantees that the Python script works out-of-the-box in local VS Code
    even if migrations or dev-server pushes haven't run on the local machine yet.
    """
    conn = get_connection()
    cursor = conn.cursor()
    
    try:
        # 1. Create Users table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT NOT NULL UNIQUE,
            name TEXT,
            created_at INTEGER DEFAULT (strftime('%s', 'now'))
        );
        """)

        # 2. Create Bookings table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER REFERENCES users(id),
            date TEXT NOT NULL,
            time TEXT NOT NULL,
            guests INTEGER NOT NULL,
            special_requests TEXT,
            status TEXT DEFAULT 'confirmed',
            created_at INTEGER DEFAULT (strftime('%s', 'now'))
        );
        """)

        # 3. Create Orders table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER REFERENCES users(id),
            total_amount REAL NOT NULL,
            address TEXT,
            notes TEXT,
            status TEXT DEFAULT 'pending',
            payment_method TEXT DEFAULT 'credit_card',
            created_at INTEGER DEFAULT (strftime('%s', 'now'))
        );
        """)

        # 4. Create Order Items table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS order_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER REFERENCES orders(id),
            item_id TEXT NOT NULL,
            item_name TEXT NOT NULL,
            quantity INTEGER NOT NULL,
            price REAL NOT NULL,
            size TEXT,
            milk_type TEXT
        );
        """)

        # 5. Create Event Requests table
        cursor.execute("""
        CREATE TABLE IF NOT EXISTS event_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER REFERENCES users(id),
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT,
            event_type TEXT,
            expected_guests INTEGER,
            event_date TEXT,
            special_requests TEXT,
            status TEXT DEFAULT 'pending',
            is_public INTEGER DEFAULT 0,
            created_at INTEGER DEFAULT (strftime('%s', 'now'))
        );
        """)
        
        # Check if we should insert seed data (if users table is completely empty)
        cursor.execute("SELECT COUNT(*) FROM users;")
        user_count = cursor.fetchone()[0]
        
        if user_count == 0:
            print("🌱 Data tables are ready! Seeding default samples for visual checking...")
            
            # Seed a sample customer and booking
            cursor.execute("INSERT INTO users (email, name) VALUES (?, ?);", ("john.doe@example.com", "John Doe"))
            user_id = cursor.lastrowid
            
            # Seed a sample booking
            cursor.execute("""
            INSERT INTO bookings (user_id, date, time, guests, special_requests, status)
            VALUES (?, ?, ?, ?, ?, ?);
            """, (user_id, "2026-06-25", "18:30", 4, "Window seat if available, please.", "confirmed"))
            
            # Seed a sample order
            cursor.execute("""
            INSERT INTO orders (user_id, total_amount, address, notes, status, payment_method)
            VALUES (?, ?, ?, ?, ?, ?);
            """, (user_id, 14.50, "Table 4", "Hot coffee", "pending", "cash"))
            order_id = cursor.lastrowid
            
            # Seed sample order item
            cursor.execute("""
            INSERT INTO order_items (order_id, item_id, item_name, quantity, price, size, milk_type)
            VALUES (?, ?, ?, ?, ?, ?, ?);
            """, (order_id, "cappuccino", "Cappuccino", 2, 7.25, "Medium", "Oat Milk"))

            conn.commit()
            print("✨ Successfully seeded sample records! Let's examine the tables:\n")
            
    except sqlite3.Error as e:
        print(f"⚠️ Table verification failed during initialization: {e}")
    finally:
        conn.close()

def inspect_database():
    """Inspects the SQLite database tables and columns."""
    print("==================================================")
    print("🔍 DISCOVERING SQLITE DATABASE TABLES")
    print("==================================================")
    
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Get list of all tables in the SQLite database
        cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
        tables = [row[0] for row in cursor.fetchall() if not row[0].startswith("sqlite_")]
        
        if not tables:
            print("📭 The database is connected but no user tables exist yet.")
            print("Please run this script file inside the workspace!")
            conn.close()
            return

        for table in tables:
            print(f"\n📋 Table: {table.upper()}")
            print("-" * 30)
            
            # Get table schema/column details
            cursor.execute(f"PRAGMA table_info({table});")
            columns = cursor.fetchall()
            for col in columns:
                # col format: (cid, name, type, notnull, dflt_value, pk)
                pk_indicator = "🔑 KEY" if col[5] else ""
                nullable_indicator = "NOT NULL" if col[3] else "NULL"
                print(f"  • {col[1]:<18} ({col[2]}) {nullable_indicator} {pk_indicator}")
            
            # Fetch and show count of rows
            cursor.execute(f"SELECT COUNT(*) FROM {table};")
            count = cursor.fetchone()[0]
            print(f"  🔢 Row Count: {count}")
            
            if count > 0:
                # Fetch up to 3 sample rows
                cursor.execute(f"SELECT * FROM {table} LIMIT 3;")
                sample_rows = cursor.fetchall()
                # Get headers
                headers = [col_desc[0] for col_desc in cursor.description]
                print(f"  📝 Samples (max 3):")
                for row in sample_rows:
                    row_dict = dict(zip(headers, row))
                    print(f"    - {row_dict}")
            else:
                print("  📝 Sample: No records present yet.")
                
        conn.close()

    except sqlite3.Error as e:
        handle_sqlite_error(e)

def query_example():
    """Demonstrates how to fetch data safely using SQL queries with parameters."""
    print("\n==================================================")
    print("💡 QUERY EXAMPLE: FETCHING BOOKINGS")
    print("==================================================")
    
    try:
        conn = get_connection()
        cursor = conn.cursor()
        
        # Custom SQL query matching user profiles with bookings
        query = """
        SELECT 
            b.id as booking_id,
            u.name as guest_name,
            u.email as guest_email,
            b.date,
            b.time,
            b.guests,
            b.status
        FROM bookings b
        LEFT JOIN users u ON b.user_id = u.id
        ORDER BY b.created_at DESC;
        """
        
        cursor.execute(query)
        rows = cursor.fetchall()
        
        if not rows:
            print("ℹ️ No bookings found in the database yet.")
            print("Book a table in the browser app interface to populate some records!")
            conn.close()
            return
            
        print("ID   | Guest Name      | Time     | Date         | Guests | Status")
        print("-" * 65)
        for r in rows:
            name = r[1] if r[1] else "Guest"
            print(f"{r[0]:<4} | {name:<15} | {r[4]:<8} | {r[3]:<12} | {r[5]:<6} | {r[6]:<10}")
            
        conn.close()
            
    except sqlite3.Error as e:
        handle_sqlite_error(e)

if __name__ == "__main__":
    # Ensure tables are built so the script runs successfully immediately
    ensure_tables_exist()
    inspect_database()
    query_example()

