import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

const MyTransactionsPage = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const response = await api.get('/transactions/mine');
      setTransactions(response.data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotals = () => {
    const sales = transactions.filter(t => t.transaction_type === 'sale');
    const purchases = transactions.filter(t => t.transaction_type === 'purchase');

    const totalSales = sales.reduce((sum, t) => sum + parseFloat(t.final_price), 0);
    const totalPurchases = purchases.reduce((sum, t) => sum + parseFloat(t.final_price), 0);

    return { sales: sales.length, purchases: purchases.length, totalSales, totalPurchases };
  };

  const totals = calculateTotals();

  return (
    <div>
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h1 className="text-3xl font-bold text-asu-maroon mb-4">My Transactions</h1>
        <p className="text-gray-600">Your completed purchases and sales</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-600 text-sm">Total Sales</p>
          <p className="text-3xl font-bold text-green-600">{totals.sales}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-600 text-sm">Total Purchases</p>
          <p className="text-3xl font-bold text-blue-600">{totals.purchases}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-600 text-sm">Revenue</p>
          <p className="text-3xl font-bold text-green-600">${totals.totalSales.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <p className="text-gray-600 text-sm">Spent</p>
          <p className="text-3xl font-bold text-blue-600">${totals.totalPurchases.toFixed(2)}</p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="text-xl text-gray-600">Loading...</div>
        </div>
      ) : transactions.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-xl text-gray-600 mb-4">No transactions yet</p>
          <Link
            to="/browse"
            className="inline-block px-6 py-3 bg-asu-maroon text-white rounded-md hover:bg-red-900 transition"
          >
            Browse Listings
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Book
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Other Party
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {transactions.map(txn => (
                <tr key={txn.txn_id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {new Date(txn.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded ${
                      txn.transaction_type === 'sale'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {txn.transaction_type === 'sale' ? 'Sale' : 'Purchase'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <div className="font-medium text-gray-800">{txn.book_title}</div>
                    <div className="text-gray-500 text-xs">
                      {txn.isbn && `ISBN: ${txn.isbn}`}
                      {txn.edition && ` • ${txn.edition}`}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {txn.transaction_type === 'sale' ? txn.buyer_name : txn.seller_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`font-bold ${
                      txn.transaction_type === 'sale' ? 'text-green-600' : 'text-blue-600'
                    }`}>
                      {txn.transaction_type === 'sale' ? '+' : '-'}${txn.final_price}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <Link
                      to={`/listings/${txn.listing_id}`}
                      className="text-asu-maroon hover:underline"
                    >
                      View Listing
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MyTransactionsPage;
