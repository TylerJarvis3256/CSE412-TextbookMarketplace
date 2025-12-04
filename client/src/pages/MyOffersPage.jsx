import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

const MyOffersPage = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchMyOffers();
  }, []);

  const fetchMyOffers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/offers/mine');
      setOffers(response.data);
    } catch (error) {
      console.error('Failed to fetch offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWithdrawOffer = async (offerId) => {
    if (!confirm('Are you sure you want to withdraw this offer?')) return;

    setError('');
    setSuccess('');

    try {
      await api.put(`/offers/${offerId}/withdraw`);
      setSuccess('Offer withdrawn successfully');
      fetchMyOffers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to withdraw offer');
    }
  };

  return (
    <div>
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h1 className="text-3xl font-bold text-asu-maroon">My Offers</h1>
        <p className="text-gray-600 mt-2">Track offers you've made on listings</p>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="text-xl text-gray-600">Loading...</div>
        </div>
      ) : offers.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-xl text-gray-600 mb-4">You haven't made any offers yet</p>
          <Link
            to="/browse"
            className="inline-block px-6 py-3 bg-asu-maroon text-white rounded-md hover:bg-red-900 transition"
          >
            Browse Listings
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {offers.map(offer => (
            <div key={offer.offer_id} className="bg-white rounded-lg shadow-md p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{offer.book_title}</h3>
                      <p className="text-sm text-gray-600">ISBN: {offer.isbn || 'N/A'}</p>
                    </div>
                    <span className={`px-3 py-1 text-sm rounded font-medium ${
                      offer.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      offer.status === 'accepted' ? 'bg-green-100 text-green-800' :
                      offer.status === 'declined' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {offer.status}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Seller:</span>
                      <span className="font-medium">{offer.seller_name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Listing Price:</span>
                      <span className="font-medium">${offer.listing_price}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Your Offer:</span>
                      <span className="font-bold text-asu-maroon text-lg">${offer.amount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Condition:</span>
                      <span className="font-medium capitalize">{offer.condition}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Offered on:</span>
                      <span className="text-gray-600">
                        {new Date(offer.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between">
                  <div>
                    {offer.status === 'accepted' && (
                      <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-3">
                        <p className="text-sm text-green-800 font-medium">Offer Accepted!</p>
                        <p className="text-xs text-green-700 mt-1">
                          Contact the seller to arrange pickup
                        </p>
                      </div>
                    )}
                    {offer.status === 'declined' && (
                      <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-3">
                        <p className="text-sm text-red-800 font-medium">Offer Declined</p>
                        <p className="text-xs text-red-700 mt-1">
                          The seller declined your offer
                        </p>
                      </div>
                    )}
                    {offer.status === 'withdrawn' && (
                      <div className="bg-gray-50 border border-gray-200 rounded-md p-3 mb-3">
                        <p className="text-sm text-gray-800 font-medium">Offer Withdrawn</p>
                        <p className="text-xs text-gray-700 mt-1">
                          You withdrew this offer
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Link
                      to={`/listings/${offer.listing_id}`}
                      className="block w-full text-center px-4 py-2 bg-asu-maroon text-white rounded-md hover:bg-red-900 transition"
                    >
                      View Listing
                    </Link>

                    {offer.status === 'pending' && offer.listing_status === 'active' && (
                      <button
                        onClick={() => handleWithdrawOffer(offer.offer_id)}
                        className="w-full px-4 py-2 border border-red-600 text-red-600 rounded-md hover:bg-red-50 transition"
                      >
                        Withdraw Offer
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOffersPage;
