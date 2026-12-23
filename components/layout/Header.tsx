import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { NAV_LINKS } from '../../constants';
import { Plane, UserCircle, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 shadow-md">
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2 text-primary-dark font-bold text-xl">
              <Plane size={28} />
              <span>AeroGenius AI</span>
            </Link>
          </div>
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.name}
                  to={link.path}
                  className={({ isActive }) =>
                    `px-3 py-2 rounded-md text-sm font-medium transition-colors duration-300 ${
                      isActive
                        ? 'bg-primary text-white'
                        : 'text-slate-700 hover:bg-primary-light hover:text-white'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}
            </div>
          </div>
           <div className="hidden md:block">
            {user ? (
                <div className="flex items-center gap-4">
                    <span className="font-medium">Welcome, {user.name}!</span>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-4 rounded-full transition-colors duration-300"
                    >
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            ) : (
                <Link to="/login" className="flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-medium py-2 px-4 rounded-full transition-colors duration-300">
                    <UserCircle size={20} />
                    <span>Login / Register</span>
                </Link>
            )}
           </div>
          <div className="-mr-2 flex md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              type="button"
              className="bg-primary inline-flex items-center justify-center p-2 rounded-md text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-primary-light focus:ring-white"
              aria-controls="mobile-menu"
              aria-expanded="false"
            >
              <span className="sr-only">Open main menu</span>
              {!isMenuOpen ? (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      {isMenuOpen && (
        <div className="md:hidden" id="mobile-menu">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.name}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                    `block px-3 py-2 rounded-md text-base font-medium transition-colors duration-300 ${
                      isActive
                        ? 'bg-primary text-white'
                        : 'text-slate-700 hover:bg-primary-light hover:text-white'
                    }`
                  }
              >
                {link.name}
              </NavLink>
            ))}
            {user ? (
                 <button onClick={handleLogout} className="w-full text-left mt-2 flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white font-medium py-2 px-3 rounded-md transition-colors duration-300">
                   <LogOut size={20} />
                   <span>Logout</span>
                 </button>
            ) : (
                 <Link to="/login" onClick={() => setIsMenuOpen(false)} className="w-full text-left mt-2 flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-medium py-2 px-3 rounded-md transition-colors duration-300">
                   <UserCircle size={20} />
                   <span>Login / Register</span>
                 </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
