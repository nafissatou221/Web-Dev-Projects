import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const HEADERS = {
  '/': {
    title: 'Welcome to LifeBalance',
    subtitle: 'Make managing your life easier'
  },
  '/tasks': { title: "Today's ToDo list" },
  '/budget': { title: 'My Budget' },
  '/settings': { title: 'Personalize your Life Balance Experience' }
};

export default function Layout() {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const header = HEADERS[pathname] || HEADERS['/'];

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  const navClass = ({ isActive }) => (isActive ? 'active' : '');

  return (
    <>
      <header>
        <h1>{header.title}</h1>
        {header.subtitle && <p>{header.subtitle}</p>}
      </header>
      <main>
        <section className="nav-bar">
          <h2>LifeBalance</h2>
          <nav>
            <NavLink to="/" end className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/tasks" className={navClass}>
              Tasks
            </NavLink>
            <NavLink to="/budget" className={navClass}>
              Budget
            </NavLink>
            <NavLink to="/settings" className={navClass}>
              Settings
            </NavLink>
            <button type="button" className="nav-logout" onClick={handleLogout}>
              Log out
            </button>
            <span className="nav-user" title={user?.email}>
              {user?.name}
            </span>
          </nav>
        </section>
        <Outlet />
      </main>
    </>
  );
}
