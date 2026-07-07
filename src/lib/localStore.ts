export interface Transaction {
  id: string;
  created_at: string;
  vendor: string;
  date: string;
  amount: number;
  category: string;
  expense_type: string;
  gst_tax_bracket: number;
}

const MOCK_DATA: Transaction[] = [];

export const getTransactions = (): Transaction[] => {
  const data = localStorage.getItem('transactions_v2');
  if (!data) {
    localStorage.setItem('transactions_v2', JSON.stringify(MOCK_DATA));
    return MOCK_DATA;
  }
  return JSON.parse(data);
};

export const addTransaction = (tx: Omit<Transaction, 'id' | 'created_at'>) => {
  const current = getTransactions();
  const newTx: Transaction = {
    ...tx,
    id: Math.random().toString(36).substring(2, 9),
    created_at: new Date().toISOString()
  };
  localStorage.setItem('transactions_v2', JSON.stringify([newTx, ...current]));
  return newTx;
};

export const getLocalUser = () => {
  const user = localStorage.getItem('demo_user');
  return user ? JSON.parse(user) : null;
};

export const setLocalUser = (name: string) => {
  const user = { name, email: name.toLowerCase().replace(' ', '') + '@example.com' };
  localStorage.setItem('demo_user', JSON.stringify(user));
  return user;
};

export const clearLocalUser = () => {
  localStorage.removeItem('demo_user');
};
