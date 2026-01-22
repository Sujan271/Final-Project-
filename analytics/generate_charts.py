import mysql.connector
import matplotlib.pyplot as plt
import os

# Determine the absolute path to the directory containing this script
script_dir = os.path.dirname(os.path.abspath(__file__))
# Construct path to frontend/public/analytics relative to this script
output_dir = os.path.join(script_dir, '..', 'frontend', 'public', 'analytics')
output_dir = os.path.normpath(output_dir)

if not os.path.exists(output_dir):
    os.makedirs(output_dir)

def generate_charts():
    try:
        # Connect to Database
        conn = mysql.connector.connect(
            host="localhost",
            user="root",
            password="",
            database="petstore_db"
        )
        cursor = conn.cursor()

        # 1. Total Revenue
        cursor.execute("SELECT SUM(total_amount) FROM orders WHERE status != 'cancelled'")
        revenue = cursor.fetchone()[0]
        revenue = float(revenue) if revenue else 0.0

        # 2. Total Users
        cursor.execute("SELECT COUNT(*) FROM users")
        total_users = cursor.fetchone()[0]

        # 3. Top Selling Products
        cursor.execute("""
            SELECT p.name, SUM(oi.quantity) as sold 
            FROM order_items oi 
            JOIN products p ON oi.product_id = p.id 
            GROUP BY p.id 
            ORDER BY sold DESC 
            LIMIT 5
        """)
        top_products = cursor.fetchall()
        
        # Prepare Data for Chart
        product_names = [row[0] for row in top_products]
        product_sales = [row[1] for row in top_products]

        # Create Visualization
        plt.figure(figsize=(10, 6))
        
        # Add Title and KPIs
        plt.suptitle('Admin Dashboard Analytics', fontsize=16, fontweight='bold')
        
        plt.subplot(2, 1, 1)
        plt.text(0.2, 0.5, f"Total Revenue\nRs. {revenue:,.2f}", 
                 fontsize=20, ha='center', va='center', bbox=dict(facecolor='#fd7e14', alpha=0.2, boxstyle='round,pad=1'))
        plt.text(0.8, 0.5, f"Total Users\n{total_users}", 
                 fontsize=20, ha='center', va='center', bbox=dict(facecolor='#fd7e14', alpha=0.2, boxstyle='round,pad=1'))
        plt.axis('off')

        # Bar Chart
        plt.subplot(2, 1, 2)
        plt.barh(product_names, product_sales, color='#fd7e14')
        plt.xlabel('Units Sold')
        plt.title('Top 5 Selling Products')
        plt.tight_layout()

        # Save Image
        output_path = os.path.join(output_dir, 'dashboard.png')
        plt.savefig(output_path)
        print(f"Dashboard generated successfully at {output_path}")

    except mysql.connector.Error as err:
        print(f"Error: {err}")
    finally:
        if 'conn' in locals() and conn.is_connected():
            cursor.close()
            conn.close()

if __name__ == "__main__":
    generate_charts()
