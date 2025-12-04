import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

const MyListingsPage = () => {
  const [listings, setListings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyListings();
  }, [filter]);

  const fetchMyListings = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? `?status=${filter}` : '';
      const response = await api.get(`/listings/mine${params}`);
      setListings(response.data);
    } catch (error) {
      console.error('Failed to fetch listings:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-asu-maroon">My Listings</h1>
          <Link
            to="/create-listing"
            className="px-4 py-2 bg-asu-maroon text-white rounded-md hover:bg-red-900 transition"
          >
            Create New Listing
          </Link>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-md transition ${
              filter === 'all'
                ? 'bg-asu-maroon text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-md transition ${
              filter === 'active'
                ? 'bg-asu-maroon text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`px-4 py-2 rounded-md transition ${
              filter === 'pending'
                ? 'bg-asu-maroon text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Pending
          </button>
          <button
            onClick={() => setFilter('sold')}
            className={`px-4 py-2 rounded-md transition ${
              filter === 'sold'
                ? 'bg-asu-maroon text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Sold
          </button>
          <button
            onClick={() => setFilter('cancelled')}
            className={`px-4 py-2 rounded-md transition ${
              filter === 'cancelled'
                ? 'bg-asu-maroon text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Cancelled
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="text-xl text-gray-600">Loading...</div>
        </div>
      ) : listings.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-xl text-gray-600 mb-4">No listings found</p>
          <Link
            to="/create-listing"
            className="inline-block px-6 py-3 bg-asu-maroon text-white rounded-md hover:bg-red-900 transition"
          >
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map(listing => (
            <div key={listing.listing_id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg text-gray-800 line-clamp-2">
                    {listing.book_title}
                  </h3>
                  <span className={`px-2 py-1 text-xs rounded ${
                    listing.status === 'active' ? 'bg-green-100 text-green-800' :
                    listing.status === 'sold' ? 'bg-gray-100 text-gray-800' :
                    listing.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {listing.status}
                  </span>
                </div>

                <p className="text-sm text-gray-600 mb-2">
                  {listing.dept_code} {listing.course_code}
                </p>

                <div className="flex justify-between items-center mb-4">
                  <span className={`text-xs px-2 py-1 rounded ${
                    listing.condition === 'new' ? 'bg-green-100 text-green-800' :
                    listing.condition === 'like-new' ? 'bg-blue-100 text-blue-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {listing.condition}
                  </span>
                  <span className="text-2xl font-bold text-asu-maroon">
                    ${listing.price}
                  </span>
                </div>

                {listing.pending_offers > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-md p-2 mb-3">
                    <p className="text-sm text-yellow-800 font-medium">
                      {listing.pending_offers} pending offer{listing.pending_offers !== 1 ? 's' : ''}
                    </p>
                  </div>
                )}

                <p className="text-xs text-gray-500 mb-3">
                  Listed: {new Date(listing.created_at).toLocaleDateString()}
                </p>

                <Link
                  to={`/listings/${listing.listing_id}`}
                  className="block w-full text-center px-4 py-2 bg-asu-maroon text-white rounded-md hover:bg-red-900 transition"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyListingsPage;
