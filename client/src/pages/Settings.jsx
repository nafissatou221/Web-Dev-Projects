import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Settings() {
  const { settings, updateSettings } = useAuth();
  const [currency, setCurrency] = useState(settings.currency);
  const [theme, setTheme] = useState(settings.theme);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    setCurrency(settings.currency);
    setTheme(settings.theme);
  }, [settings]);

  async function save(nextCurrency, nextTheme) {
    try {
      await updateSettings({ currency: nextCurrency, theme: nextTheme });
      setMessage('Changes saved.');
      setError('');
    } catch (err) {
      setError(err.message);
      setMessage('');
    }
  }

  return (
    <section id="settings-content">
      {error && <p className="form-error">{error}</p>}
      {message && <p className="form-success">{message}</p>}

      <section id="currency-part">
        <h2>Currency</h2>
        <label htmlFor="currency">Choose your currency.</label>
        <select
          id="currency"
          name="currency"
          value={currency}
          onChange={(event) => setCurrency(event.target.value)}
        >
          <option value="XOF">Franc CFA</option>
          <option value="EUR">Euro</option>
          <option value="USD">US Dollar</option>
        </select>
      </section>

      <section id="pref-part">
        <h2>App Preference</h2>
        <label htmlFor="pref">Choose you preferred mode.</label>
        <select
          id="pref"
          name="pref"
          value={theme}
          onChange={(event) => setTheme(event.target.value)}
        >
          <option value="Dark">Dark mode</option>
          <option value="Light">Light mode</option>
        </select>
      </section>

      <div id="settings-button">
        <button
          type="reset"
          id="reset-type"
          onClick={() => {
            setCurrency('XOF');
            setTheme('Light');
            save('XOF', 'Light');
          }}
        >
          Reset to Default
        </button>
        <button type="submit" id="submit-type" onClick={() => save(currency, theme)}>
          Save Changes
        </button>
      </div>
    </section>
  );
}
