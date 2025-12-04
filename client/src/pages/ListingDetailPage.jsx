import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const ListingDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [offers, setOffers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const [offerAmount, setOfferAmount] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchListing();
    fetchMessages();
  }, [id]);

  useEffect(() => {
    if (listing && listing.seller_id === user?.user_id) {
      fetchOffers();
    }
  }, [listing, user]);

  const fetchListing = async () => {
    try {
      const response = await api.get(`/listings/${id}`);
      setListing(response.data);
    } catch (error) {
      console.error('Failed to fetch listing:', error);
      setError('Failed to load listing');
    } finally {
      setLoading(false);
    }
  };

  const fetchOffers = async () => {
    try {
      const response = await api.get(`/offers/listing/${id}`);
      setOffers(response.data);
    } catch (error) {
      console.error('Failed to fetch offers:', error);
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await api.get(`/messages?listing_id=${id}`);
      setMessages(response.data);
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const handleMakeOffer = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.post('/offers', {
        listing_id: parseInt(id),
        amount: parseFloat(offerAmount),
      });
      setSuccess('Offer submitted successfully!');
      setOfferAmount('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit offer');
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await api.post('/messages', {
        listing_id: parseInt(id),
        recipient_id: listing.seller_id,
        body: messageBody,
      });
      setMessageBody('');
      fetchMessages();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send message');
    }
  };

  const handleAcceptOffer = async (offerId) => {
    if (!confirm('Accept this offer? This will mark the listing as sold.')) return;

    try {
      await api.put(`/offers/${offerId}/accept`);
      setSuccess('Offer accepted! Listing marked as sold.');
      fetchListing();
      fetchOffers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to accept offer');
    }
  };

  const handleDeclineOffer = async (offerId) => {
    try {
      await api.put(`/offers/${offerId}/decline`);
      setSuccess('Offer declined');
      fetchOffers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to decline offer');
    }
  };

  const handleUpdateListing = async (status) => {
    try {
      await api.put(`/listings/${id}`, { status });
      setSuccess(`Listing ${status}`);
      fetchListing();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update listing');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <p className="text-xl text-gray-600">Listing not found</p>
      </div>
    );
  }

  const isSeller = listing.seller_id === user?.user_id;
  const isActive = listing.status === 'active';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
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

          <div className="flex justify-between items-start mb-4">
            <h1 className="text-3xl font-bold text-gray-800">{listing.book_title}</h1>
            <span className={`px-3 py-1 rounded text-sm font-medium ${
              listing.status === 'active' ? 'bg-green-100 text-green-800' :
              listing.status === 'sold' ? 'bg-gray-100 text-gray-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {listing.status}
            </span>
          </div>

          <div className="space-y-2 mb-6">
            {listing.isbn && (
              <p className="text-gray-600"><span className="font-medium">ISBN:</span> {listing.isbn}</p>
            )}
            {listing.edition && (
              <p className="text-gray-600"><span className="font-medium">Edition:</span> {listing.edition}</p>
            )}
            {listing.publisher && (
              <p className="text-gray-600"><span className="font-medium">Publisher:</span> {listing.publisher}</p>
            )}
            {listing.year && (
              <p className="text-gray-600"><span className="font-medium">Year:</span> {listing.year}</p>
            )}
            {listing.authors && (
              <p className="text-gray-600"><span className="font-medium">Authors:</span> {listing.authors}</p>
            )}
          </div>

          <div className="border-t pt-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">Price:</span>
              <span className="text-3xl font-bold text-asu-maroon">${listing.price}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">Condition:</span>
              <span className="font-medium capitalize">{listing.condition}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">Course:</span>
              <span className="font-medium">
                {listing.dept_code} {listing.course_code} - {listing.course_title}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Seller:</span>
              <span className="font-medium">{listing.seller_name}</span>
            </div>
          </div>

          {isSeller ? (
            <div className="border-t pt-4">
              <h3 className="font-bold text-lg mb-3">Manage Listing</h3>
              <div className="flex gap-3">
                {isActive && (
                  <button
                    onClick={() => handleUpdateListing('cancelled')}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                  >
                    Cancel Listing
                  </button>
                )}
              </div>
            </div>
          ) : (
            isActive && (
              <div className="border-t pt-4">
                <h3 className="font-bold text-lg mb-3">Make an Offer</h3>
                <form onSubmit={handleMakeOffer} className="flex gap-3">
                  <input
                    type="number"
                    step="0.01"
                    value={offerAmount}
                    onChange={(e) => setOfferAmount(e.target.value)}
                    placeholder="Enter amount"
                    required
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2 bg-asu-maroon text-white rounded-md hover:bg-red-900"
                  >
                    Submit Offer
                  </button>
                </form>
              </div>
            )
          )}
        </div>

        {isSeller && offers.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="font-bold text-lg mb-4">Offers Received</h3>
            <div className="space-y-3">
              {offers.map(offer => (
                <div key={offer.offer_id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-medium">{offer.buyer_name}</p>
                      <p className="text-sm text-gray-600">{offer.buyer_email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-asu-maroon">${offer.amount}</p>
                      <span className={`text-xs px-2 py-1 rounded ${
                        offer.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        offer.status === 'accepted' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {offer.status}
                      </span>
                    </div>
                  </div>
                  {offer.status === 'pending' && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => handleAcceptOffer(offer.offer_id)}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => handleDeclineOffer(offer.offer_id)}
                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-1">
        <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
          <h3 className="font-bold text-lg mb-4">Messages</h3>

          <div className="mb-4 max-h-96 overflow-y-auto space-y-3">
            {messages.length === 0 ? (
              <p className="text-gray-500 text-sm">No messages yet</p>
            ) : (
              messages.map(msg => (
                <div
                  key={msg.message_id}
                  className={`p-3 rounded-lg ${
                    msg.sender_id === user?.user_id
                      ? 'bg-asu-maroon bg-opacity-10 ml-4'
                      : 'bg-gray-100 mr-4'
                  }`}
                >
                  <p className="text-xs text-gray-600 mb-1">
                    {msg.sender_name} • {new Date(msg.created_at).toLocaleDateString()}
                  </p>
                  <p className="text-sm">{msg.body}</p>
                </div>
              ))
            )}
          </div>

          {!isSeller && isActive && (
            <form onSubmit={handleSendMessage} className="border-t pt-4">
              <textarea
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder="Type your message..."
                required
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon mb-2"
              />
              <button
                type="submit"
                className="w-full px-4 py-2 bg-asu-maroon text-white rounded-md hover:bg-red-900"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ListingDetailPage;
