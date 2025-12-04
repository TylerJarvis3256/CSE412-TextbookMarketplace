import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-asu-maroon text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link to="/" className="text-2xl font-bold hover:text-asu-gold transition">
                ASU Textbook Marketplace
              </Link>
              <div className="hidden md:flex space-x-4">
                <Link to="/browse" className="hover:text-asu-gold transition px-3 py-2 rounded-md">
                  Browse
                </Link>
                <Link to="/create-listing" className="hover:text-asu-gold transition px-3 py-2 rounded-md">
                  Sell Book
                </Link>
                <Link to="/my-listings" className="hover:text-asu-gold transition px-3 py-2 rounded-md">
                  My Listings
                </Link>
                <Link to="/my-offers" className="hover:text-asu-gold transition px-3 py-2 rounded-md">
                  My Offers
                </Link>
                <Link to="/my-transactions" className="hover:text-asu-gold transition px-3 py-2 rounded-md">
                  Transactions
                </Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm">Hello, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="bg-asu-gold text-asu-maroon px-4 py-2 rounded-md hover:bg-yellow-500 transition font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
