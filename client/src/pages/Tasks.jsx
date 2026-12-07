import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getTasks()
      .then((data) => active && setTasks(data.tasks))
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, []);

  async function addTask(event) {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    try {
      const data = await api.addTask(text);
      setTasks((current) => [...current, data.task]);
      setInput('');
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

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

  async function reset() {
    try {
      await api.resetTasks();
      setTasks([]);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section id="task-content">
      {error && <p className="form-error">{error}</p>}

      <section id="action-form">
        <form onSubmit={addTask}>
          <label htmlFor="action">Add an action</label>
          <div id="inp-bout">
            <input
              id="action"
              type="text"
              name="action"
              placeholder="Ex: Go to sport"
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <button type="submit">Add action</button>
          </div>
        </form>
      </section>

      <section id="list">
        <h2>Action's list</h2>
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
        <button id="reset-tasks" type="button" onClick={reset}>
          Reset tasks
        </button>
      </section>
    </section>
  );
}
