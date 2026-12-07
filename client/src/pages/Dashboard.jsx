import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatAmount } from '../utils/currency.js';

export default function Dashboard() {
  const { settings } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [budget, setBudget] = useState({ income: 0, expenses: 0, savings: 0, balance: 0 });
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([api.getTasks(), api.getBudget()])
      .then(([taskData, budgetData]) => {
        if (!active) return;
        setTasks(taskData.tasks);
        setBudget(budgetData);
      })
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, []);

  async function toggle(task) {
    try {
      const data = await api.updateTask(task.id, !task.completed);
      setTasks((current) =>
        current.map((item) => (item.id === data.task.id ? data.task : item))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  const completed = tasks.filter((task) => task.completed).length;
  const percentage = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);

  return (
    <section id="dashboard-content">
      {error && <p className="form-error">{error}</p>}

      <section id="task">
        <h2>Today's task</h2>
        <ul id="list1">
          {tasks.map((task) => (
            <li key={task.id}>
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggle(task)}
              />{' '}
              {task.text}
            </li>
          ))}
        </ul>
        <p>
          <strong>
            Progress <span id="progress">{percentage}%</span>
          </strong>
        </p>
        <div id="progress-bar">
          <div id="progress-fill" style={{ width: `${percentage}%` }} />
        </div>
      </section>

      <section id="finance">
        <h2>Finance</h2>
        <p>
          Income: <span id="total-income">{formatAmount(budget.income, settings.currency)}</span>
        </p>
        <p>
          Expenses:{' '}
          <span id="total-expenses">{formatAmount(budget.expenses, settings.currency)}</span>
        </p>
        <p>
          Balance:{' '}
          <span id="total-balance">{formatAmount(budget.balance, settings.currency)}</span>
        </p>
        <p>
          Savings: <span id="total-savings">{formatAmount(budget.savings, settings.currency)}</span>
        </p>
      </section>
    </section>
  );
}
