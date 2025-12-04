import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

const BrowseListingsPage = () => {
  const [listings, setListings] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    search: '',
    dept_id: '',
    course_id: '',
    condition: '',
    min_price: '',
    max_price: '',
    sort: 'date_desc',
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (filters.dept_id) {
      fetchCourses(filters.dept_id);
    } else {
      setCourses([]);
      setFilters(prev => ({ ...prev, course_id: '' }));
    }
  }, [filters.dept_id]);

  useEffect(() => {
    fetchListings();
  }, [filters]);

  const fetchDepartments = async () => {
    try {
      const response = await api.get('/departments');
      setDepartments(response.data);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  const fetchCourses = async (deptId) => {
    try {
      const response = await api.get(`/courses?dept_id=${deptId}`);
      setCourses(response.data);
    } catch (error) {
      console.error('Failed to fetch courses:', error);
    }
  };

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });

      const response = await api.get(`/listings?${params}`);
      setListings(response.data);
    } catch (error) {
      console.error('Failed to fetch listings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      dept_id: '',
      course_id: '',
      condition: '',
      min_price: '',
      max_price: '',
      sort: 'date_desc',
    });
  };

  return (
    <div>
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h1 className="text-3xl font-bold text-asu-maroon mb-4">Browse Textbooks</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <input
            type="text"
            placeholder="Search by title, ISBN, or author..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
          />

          <select
            value={filters.dept_id}
            onChange={(e) => handleFilterChange('dept_id', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
          >
            <option value="">All Departments</option>
            {departments.map(dept => (
              <option key={dept.dept_id} value={dept.dept_id}>
                {dept.code} - {dept.name}
              </option>
            ))}
          </select>

          <select
            value={filters.course_id}
            onChange={(e) => handleFilterChange('course_id', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
            disabled={!filters.dept_id}
          >
            <option value="">All Courses</option>
            {courses.map(course => (
              <option key={course.course_id} value={course.course_id}>
                {course.code} - {course.title}
              </option>
            ))}
          </select>

          <select
            value={filters.condition}
            onChange={(e) => handleFilterChange('condition', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
          >
            <option value="">All Conditions</option>
            <option value="new">New</option>
            <option value="like-new">Like New</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="poor">Poor</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="number"
            placeholder="Min Price"
            value={filters.min_price}
            onChange={(e) => handleFilterChange('min_price', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
          />

          <input
            type="number"
            placeholder="Max Price"
            value={filters.max_price}
            onChange={(e) => handleFilterChange('max_price', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
          />

          <select
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        <div className="mt-4">
          <button
            onClick={clearFilters}
            className="text-asu-maroon hover:underline text-sm font-medium"
          >
            Clear all filters
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="text-xl text-gray-600">Loading listings...</div>
        </div>
      ) : listings.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-xl text-gray-600">No listings found</p>
          <p className="text-gray-500 mt-2">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.map(listing => (
            <Link
              key={listing.listing_id}
              to={`/listings/${listing.listing_id}`}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition overflow-hidden"
            >
              <div className="p-6">
                <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-2">
                  {listing.book_title}
                </h3>
                <p className="text-sm text-gray-600 mb-2">
                  {listing.dept_code} {listing.course_code} - {listing.course_title || 'General'}
                </p>
                <p className="text-sm text-gray-500 mb-1">
                  ISBN: {listing.isbn || 'N/A'}
                </p>
                {listing.authors && (
                  <p className="text-sm text-gray-500 mb-3 line-clamp-1">
                    By: {listing.authors}
                  </p>
                )}
                <div className="flex justify-between items-center mt-4 pt-4 border-t">
                  <div>
                    <span className={`inline-block px-2 py-1 text-xs rounded ${
                      listing.condition === 'new' ? 'bg-green-100 text-green-800' :
                      listing.condition === 'like-new' ? 'bg-blue-100 text-blue-800' :
                      listing.condition === 'good' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {listing.condition}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-asu-maroon">
                    ${listing.price}
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-2">
                  Seller: {listing.seller_name}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default BrowseListingsPage;
