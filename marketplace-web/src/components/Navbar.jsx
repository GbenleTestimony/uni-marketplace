import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          Market
        </Link>
        <nav className="nav-links">
          <NavLink to="/" end>
            Browse
          </NavLink>
          {user ? (
            <>
              <NavLink to="/sell">Sell</NavLink>
              <NavLink to="/dashboard">Dashboard</NavLink>
              <button className="link-button" onClick={logout}>
                Log out ({user.name.split(' ')[0]})
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Log in</NavLink>
              <NavLink to="/signup">Sign up</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
