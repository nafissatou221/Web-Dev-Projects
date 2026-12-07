import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatAmount } from '../utils/currency.js';

const EMPTY_BUDGET = {
  income: 0,
  expenses: 0,
  savings: 0,
  balance: 0,
  transactions: []
};

export default function Budget() {
  const { settings } = useAuth();
  const [budget, setBudget] = useState(EMPTY_BUDGET);
  const [income, setIncome] = useState('');
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [savings, setSavings] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setBudget(await api.getBudget());
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function submit(action, resetFields) {
    try {
      await action();
      resetFields();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function addIncome(event) {
    event.preventDefault();
    submit(() => api.addIncome(income), () => setIncome(''));
  }

  function addExpense(event) {
    event.preventDefault();
    submit(() => api.addExpense(category, amount), () => {
      setCategory('');
      setAmount('');
    });
  }

  function addSavings(event) {
    event.preventDefault();
    submit(() => api.addSavings(savings), () => setSavings(''));
  }

  async function reset() {
    try {
      await api.resetBudget();
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section id="budget-content">
      {error && <p className="form-error">{error}</p>}

      <div id="label-part">
        <form id="income-form" onSubmit={addIncome}>
          <label htmlFor="income">Add Income</label>
          <input
            id="income"
            type="text"
            name="income"
            placeholder="Enter Amount"
            value={income}
            onChange={(event) => setIncome(event.target.value)}
          />
          <button type="submit">+Add Income</button>
        </form>

        <form id="expense-form" onSubmit={addExpense}>
          <label>Add Expense</label>
          <label htmlFor="expense">Expense Category</label>
          <input
            id="expense"
            type="text"
            name="expense"
            placeholder="Ex. Clothing"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          />
          <label htmlFor="amount">Amount</label>
          <input
            id="amount"
            type="text"
            name="amount"
            placeholder="Enter Amount"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <button type="submit">+Add Expense</button>
        </form>

        <form id="savings-form" onSubmit={addSavings}>
          <label htmlFor="savings">Add Savings</label>
          <input
            id="savings"
            type="text"
            name="income"
            placeholder="Enter Amount"
            value={savings}
            onChange={(event) => setSavings(event.target.value)}
          />
          <button type="submit">+Add Savings</button>
        </form>
      </div>

      <section id="list-part">
        <h2>Recent Transactions</h2>
        <ul id="list2">
          {budget.transactions.map((transaction) => {
            if (transaction.type === 'income') {
              return (
                <li key={transaction.id} className="income">
                  Income: +{formatAmount(transaction.amount, settings.currency)}
                </li>
              );
            }
            if (transaction.type === 'expense') {
              return (
                <li key={transaction.id} className="expense">
                  {transaction.category}: -{formatAmount(transaction.amount, settings.currency)}
                </li>
              );
            }
            return (
              <li key={transaction.id} className="savings">
                Savings: +{formatAmount(transaction.amount, settings.currency)}
              </li>
            );
          })}
        </ul>
        <button id="reset-budget" type="button" onClick={reset}>
          Reset Budget
        </button>
      </section>
    </section>
  );
}
