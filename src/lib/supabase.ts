import alasql from 'alasql';

export type Transaction = {
  id?: number;
  created_at?: string;
  vendor_name: string;
  date: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  gst_tax_bracket: string;
  expense_type: string;
  description: string | null;
};

// Initialize an in-browser local database that automatically persists to localStorage
alasql("CREATE LOCALSTORAGE DATABASE IF NOT EXISTS aicfo");
alasql("ATTACH LOCALSTORAGE DATABASE aicfo");
alasql("USE aicfo");
alasql(`
  CREATE TABLE IF NOT EXISTS transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    created_at STRING,
    vendor_name STRING,
    date STRING,
    amount NUMBER,
    type STRING,
    category STRING,
    gst_tax_bracket STRING,
    expense_type STRING,
    description STRING
  )
`);

export async function insertTransaction(tx: Omit<Transaction, 'id' | 'created_at'>) {
  const timestamp = new Date().toISOString();
  return alasql("INSERT INTO transactions (created_at, vendor_name, date, amount, type, category, gst_tax_bracket, expense_type, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)", 
    [timestamp, tx.vendor_name, tx.date, tx.amount, tx.type, tx.category, tx.gst_tax_bracket, tx.expense_type, tx.description]);
}

export async function getAllTransactions(): Promise<Transaction[]> {
  return alasql("SELECT * FROM transactions");
}

export async function clearAllTransactions() {
  try {
    alasql("DELETE FROM transactions");
  } catch (error) {
    console.error("CLEAR_DB_ERROR:", error);
  }
}

// Wrapper for SQL execution with error logging
export async function executeReadOnlySQL(query: string) {
  try {
    // Basic read-only validation
    const upperQuery = query.toUpperCase();
    if (
      upperQuery.includes('DROP') || 
      upperQuery.includes('DELETE') || 
      upperQuery.includes('UPDATE') || 
      upperQuery.includes('INSERT') || 
      upperQuery.includes('ALTER')
    ) {
      throw new Error("Security Violation: Only SELECT queries are allowed.");
    }

    // AlaSQL executes the raw SELECT query dynamically exactly like a server DB
    const data = alasql(query);
    return data;
  } catch (error: any) {
    console.error("SQL_EXECUTION_ERROR:", error);
    throw error;
  }
}
