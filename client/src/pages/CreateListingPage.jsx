import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

const CreateListingPage = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBook, setSelectedBook] = useState(null);
  const [createNewBook, setCreateNewBook] = useState(false);

  const [newBook, setNewBook] = useState({
    isbn: '',
    title: '',
    edition: '',
    publisher: '',
    year: '',
    dept_id: '',
    author_ids: [],
  });

  const [listingData, setListingData] = useState({
    price: '',
    condition: 'good',
    course_id: '',
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDepartments();
    fetchAuthors();
  }, []);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      fetchBooks();
    }
  }, [searchQuery]);

  useEffect(() => {
    if (listingData.dept_id || newBook.dept_id) {
      const deptId = listingData.dept_id || newBook.dept_id;
      fetchCourses(deptId);
    }
  }, [listingData.dept_id, newBook.dept_id]);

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

  const fetchBooks = async () => {
    try {
      const response = await api.get(`/books?search=${searchQuery}`);
      setBooks(response.data);
    } catch (error) {
      console.error('Failed to fetch books:', error);
    }
  };

  const fetchAuthors = async () => {
    try {
      const response = await api.get('/authors');
      setAuthors(response.data);
    } catch (error) {
      console.error('Failed to fetch authors:', error);
    }
  };

  const handleSelectBook = (book) => {
    setSelectedBook(book);
    setCreateNewBook(false);
    setStep(2);
  };

  const handleCreateNewBook = async () => {
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/books', {
        ...newBook,
        year: newBook.year ? parseInt(newBook.year) : null,
      });
      setSelectedBook(response.data);
      setCreateNewBook(false);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create book');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateListing = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/listings', {
        book_id: selectedBook.book_id,
        course_id: listingData.course_id || null,
        price: parseFloat(listingData.price),
        condition: listingData.condition,
      });

      navigate(`/listings/${response.data.listing_id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h1 className="text-3xl font-bold text-asu-maroon mb-2">Create a Listing</h1>
        <div className="flex items-center space-x-4 mt-4">
          <div className={`flex items-center ${step >= 1 ? 'text-asu-maroon' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-asu-maroon text-white' : 'bg-gray-300'}`}>
              1
            </div>
            <span className="ml-2 font-medium">Select Book</span>
          </div>
          <div className="flex-1 border-t-2 border-gray-300"></div>
          <div className={`flex items-center ${step >= 2 ? 'text-asu-maroon' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-asu-maroon text-white' : 'bg-gray-300'}`}>
              2
            </div>
            <span className="ml-2 font-medium">Listing Details</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {step === 1 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Find or Create Book</h2>

          {!createNewBook ? (
            <>
              <input
                type="text"
                placeholder="Search by title, ISBN, or author..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon mb-4"
              />

              {books.length > 0 && (
                <div className="space-y-2 mb-4">
                  {books.map(book => (
                    <div
                      key={book.book_id}
                      onClick={() => handleSelectBook(book)}
                      className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <h3 className="font-medium">{book.title}</h3>
                      <p className="text-sm text-gray-600">
                        {book.isbn && `ISBN: ${book.isbn} • `}
                        {book.edition && `${book.edition} • `}
                        {book.authors}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => setCreateNewBook(true)}
                className="w-full px-4 py-2 border-2 border-asu-maroon text-asu-maroon rounded-md hover:bg-asu-maroon hover:text-white transition"
              >
                Can't find your book? Create New Book
              </button>
            </>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={newBook.title}
                    onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ISBN
                  </label>
                  <input
                    type="text"
                    value={newBook.isbn}
                    onChange={(e) => setNewBook({ ...newBook, isbn: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Edition
                  </label>
                  <input
                    type="text"
                    value={newBook.edition}
                    onChange={(e) => setNewBook({ ...newBook, edition: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Publisher
                  </label>
                  <input
                    type="text"
                    value={newBook.publisher}
                    onChange={(e) => setNewBook({ ...newBook, publisher: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Year
                  </label>
                  <input
                    type="number"
                    value={newBook.year}
                    onChange={(e) => setNewBook({ ...newBook, year: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Department
                  </label>
                  <select
                    value={newBook.dept_id}
                    onChange={(e) => setNewBook({ ...newBook, dept_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                  >
                    <option value="">Select Department</option>
                    {departments.map(dept => (
                      <option key={dept.dept_id} value={dept.dept_id}>
                        {dept.code} - {dept.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Authors
                </label>
                <select
                  multiple
                  value={newBook.author_ids}
                  onChange={(e) => setNewBook({
                    ...newBook,
                    author_ids: Array.from(e.target.selectedOptions, option => parseInt(option.value))
                  })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                  size="5"
                >
                  {authors.map(author => (
                    <option key={author.author_id} value={author.author_id}>
                      {author.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setCreateNewBook(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateNewBook}
                  disabled={loading || !newBook.title}
                  className="flex-1 px-4 py-2 bg-asu-maroon text-white rounded-md hover:bg-red-900 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create Book & Continue'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {step === 2 && selectedBook && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Listing Details</h2>

          <div className="bg-gray-50 p-4 rounded-lg mb-6">
            <h3 className="font-medium text-gray-800">{selectedBook.title}</h3>
            <p className="text-sm text-gray-600">
              {selectedBook.isbn && `ISBN: ${selectedBook.isbn}`}
            </p>
          </div>

          <form onSubmit={handleCreateListing} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Price *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={listingData.price}
                  onChange={(e) => setListingData({ ...listingData, price: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Condition *
                </label>
                <select
                  value={listingData.condition}
                  onChange={(e) => setListingData({ ...listingData, condition: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                >
                  <option value="new">New</option>
                  <option value="like-new">Like New</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="poor">Poor</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department (Optional)
                </label>
                <select
                  value={listingData.dept_id}
                  onChange={(e) => setListingData({ ...listingData, dept_id: e.target.value, course_id: '' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => (
                    <option key={dept.dept_id} value={dept.dept_id}>
                      {dept.code} - {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Course (Optional)
                </label>
                <select
                  value={listingData.course_id}
                  onChange={(e) => setListingData({ ...listingData, course_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-asu-maroon"
                  disabled={!listingData.dept_id}
                >
                  <option value="">Select Course</option>
                  {courses.map(course => (
                    <option key={course.course_id} value={course.course_id}>
                      {course.code} - {course.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => { setStep(1); setSelectedBook(null); }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-asu-maroon text-white rounded-md hover:bg-red-900 disabled:opacity-50"
              >
                {loading ? 'Creating Listing...' : 'Create Listing'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default CreateListingPage;
