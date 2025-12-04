import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const HomePage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [statsRes, activityRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/dashboard/activity'),
        ]);
        setStats(statsRes.data);
        setActivity(activityRes.data);
      } catch (error) {
        console.error('Failed to fetch dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <h1 className="text-3xl font-bold text-asu-maroon mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">Here's what's happening with your marketplace activity</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Active Listings</p>
              <p className="text-3xl font-bold text-asu-maroon">{stats?.activeListings || 0}</p>
            </div>
            <div className="bg-asu-maroon bg-opacity-10 p-3 rounded-full">
              <svg className="w-8 h-8 text-asu-maroon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Offers Received</p>
              <p className="text-3xl font-bold text-asu-maroon">{stats?.offersReceived || 0}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Offers Made</p>
              <p className="text-3xl font-bold text-asu-maroon">{stats?.offersMade || 0}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Recent Transactions</p>
              <p className="text-3xl font-bold text-asu-maroon">{stats?.recentTransactions || 0}</p>
            </div>
            <div className="bg-asu-gold bg-opacity-30 p-3 rounded-full">
              <svg className="w-8 h-8 text-yellow-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              to="/browse"
              className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <h3 className="font-medium text-asu-maroon">Browse Textbooks</h3>
              <p className="text-sm text-gray-600">Find books for your classes</p>
            </Link>
            <Link
              to="/create-listing"
              className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <h3 className="font-medium text-asu-maroon">Sell a Book</h3>
              <p className="text-sm text-gray-600">List your textbook for sale</p>
            </Link>
            <Link
              to="/my-offers"
              className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
            >
              <h3 className="font-medium text-asu-maroon">View My Offers</h3>
              <p className="text-sm text-gray-600">Check the status of your offers</p>
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Recent Activity</h2>
          {activity.length === 0 ? (
            <p className="text-gray-500">No recent activity</p>
          ) : (
            <div className="space-y-3">
              {activity.map((item, index) => (
                <div key={index} className="p-3 border border-gray-200 rounded-lg">
                  {item.type === 'offer_received' && (
                    <>
                      <p className="text-sm font-medium text-gray-800">
                        New offer from {item.user_name}
                      </p>
                      <p className="text-sm text-gray-600">
                        ${item.amount} for {item.book_title}
                      </p>
                      <Link
                        to={`/listings/${item.listing_id}`}
                        className="text-xs text-asu-maroon hover:underline"
                      >
                        View listing →
                      </Link>
                    </>
                  )}
                  {item.type === 'offer_made' && (
                    <>
                      <p className="text-sm font-medium text-gray-800">
                        Your offer: ${item.amount}
                      </p>
                      <p className="text-sm text-gray-600">
                        {item.book_title} - {item.status}
                      </p>
                    </>
                  )}
                  {item.type === 'message' && (
                    <>
                      <p className="text-sm font-medium text-gray-800">
                        Message from {item.user_name}
                      </p>
                      <p className="text-sm text-gray-600 truncate">{item.body}</p>
                      <Link
                        to={`/listings/${item.listing_id}`}
                        className="text-xs text-asu-maroon hover:underline"
                      >
                        View conversation →
                      </Link>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
