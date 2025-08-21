import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Rating from 'react-rating-stars-component';
import './App.css';

const App = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  
  // Pagination
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  
  // Filters
  const [filters, setFilters] = useState({
    title: '',
    cuisine: '',
    rating: '',
    total_time: '',
    calories: ''
  });
  
  const [isSearchMode, setIsSearchMode] = useState(false);

  // Fetch recipes
  const fetchRecipes = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(`/api/recipes?page=${page}&limit=${limit}`);
      setRecipes(response.data.data);
      setTotal(response.data.total);
      setTotalPages(response.data.totalPages);
    } catch (err) {
      setError('Failed to fetch recipes');
      console.error('Error fetching recipes:', err);
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  // Search recipes
  const searchRecipes = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value.trim()) {
          params.append(key, value.trim());
        }
      });
      
      const response = await axios.get(`/api/recipes/search?${params}`);
      setRecipes(response.data.data);
      setIsSearchMode(true);
    } catch (err) {
      setError('Failed to search recipes');
      console.error('Error searching recipes:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Initial load
  useEffect(() => {
    if (!isSearchMode) {
      fetchRecipes();
    }
  }, [fetchRecipes, isSearchMode]);

  // Handle filter changes
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({
      ...prev,
      [filterName]: value
    }));
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({
      title: '',
      cuisine: '',
      rating: '',
      total_time: '',
      calories: ''
    });
    setIsSearchMode(false);
    setPage(1);
  };

  // Truncate text
  const truncateText = (text, maxLength = 50) => {
    if (!text) return '';
    return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
  };

  // Format time
  const formatTime = (time) => {
    if (!time) return 'N/A';
    return `${time} min`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
          Recipe Collection
        </h1>

        {/* Filters */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Filters</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Search by title..."
                value={filters.title}
                onChange={(e) => handleFilterChange('title', e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cuisine
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., Italian"
                value={filters.cuisine}
                onChange={(e) => handleFilterChange('cuisine', e.target.value)}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rating
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={filters.rating}
                onChange={(e) => handleFilterChange('rating', e.target.value)}
              >
                <option value="">Any rating</option>
                <option value=">=4.5">4.5+ stars</option>
                <option value=">=4.0">4.0+ stars</option>
                <option value=">=3.5">3.5+ stars</option>
                <option value=">=3.0">3.0+ stars</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Time
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={filters.total_time}
                onChange={(e) => handleFilterChange('total_time', e.target.value)}
              >
                <option value="">Any time</option>
                <option value="<=30">≤ 30 min</option>
                <option value="<=60">≤ 1 hour</option>
                <option value="<=120">≤ 2 hours</option>
              </select>
            </div>
            
            <div>
              <label className="block text.sm font-medium text-gray-700 mb-1">
                Calories
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={filters.calories}
                onChange={(e) => handleFilterChange('calories', e.target.value)}
              >
                <option value="">Any calories</option>
                <option value="<=200">≤ 200 cal</option>
                <option value="<=400">≤ 400 cal</option>
                <option value="<=600">≤ 600 cal</option>
              </select>
            </div>
          </div>
          
          <div className="flex gap-2 mt-4">
            <button
              onClick={searchRecipes}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Search
            </button>
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500"
            >
              Clear Filters
            </button>
          </div>
        </div>

        {/* Results per page */}
        {!isSearchMode && (
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">
                Results per page:
              </label>
              <select
                className="px-3 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={limit}
                onChange={(e) => {
                  setLimit(parseInt(e.target.value));
                  setPage(1);
                }}
              >
                <option value="15">15</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
            </div>
            
            {total > 0 && (
              <div className="text-sm text-gray-600">
                Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, total)} of {total} recipes
              </div>
            )}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading recipes...</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* No results */}
        {!loading && recipes.length === 0 && !error && (
          <div className="text-center py-8">
            <p className="text-gray-600 text-lg">
              {isSearchMode ? 'No recipes found matching your search criteria.' : 'No recipes available.'}
            </p>
          </div>
        )}

        {/* Recipe Table */}
        {recipes.length > 0 && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Title
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cuisine
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rating
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Total Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Serves
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {recipes.map((recipe, index) => (
                    <tr
                      key={recipe._id || index}
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => setSelectedRecipe(recipe)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {truncateText(recipe.title, 60)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {recipe.cuisine || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {recipe.rating ? (
                          <div className="flex items-center">
                            <Rating
                              count={5}
                              value={recipe.rating}
                              edit={false}
                              size={18}
                              activeColor="#ffd700"
                            />
                            <span className="ml-2 text-sm text-gray-600">
                              ({recipe.rating.toFixed(1)})
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">No rating</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatTime(recipe.total_time)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {recipe.serves || 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        {!isSearchMode && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <button
              onClick={() => setPage(prev => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-700">
                Page {page} of {totalPages}
              </span>
            </div>
            
            <button
              onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
              disabled={page === totalPages}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Recipe Detail Drawer */}
      {selectedRecipe && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setSelectedRecipe(null)}></div>
          <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-xl">
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {selectedRecipe.title}
                  </h2>
                  <p className="text-gray-600 mt-1">
                    {selectedRecipe.cuisine || 'Cuisine not specified'}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedRecipe(null)}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {/* Rating */}
                {selectedRecipe.rating && (
                  <div className="mb-6">
                    <div className="flex items-center">
                      <Rating
                        count={5}
                        value={selectedRecipe.rating}
                        edit={false}
                        size={24}
                        activeColor="#ffd700"
                      />
                      <span className="ml-3 text-lg text-gray-700">
                        {selectedRecipe.rating.toFixed(1)} / 5.0
                      </span>
                    </div>
                  </div>
                )}

                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                      Total Time
                    </h3>
                    <p className="mt-1 text-lg text-gray-900">
                      {formatTime(selectedRecipe.total_time)}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                      Serves
                    </h3>
                    <p className="mt-1 text-lg text-gray-900">
                      {selectedRecipe.serves || 'Not specified'}
                    </p>
                  </div>
                </div>

                {/* Description */}
                {selectedRecipe.description && (
                  <div className="mb-6">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">
                      Description
                    </h3>
                    <p className="text-gray-700 leading-relaxed">
                      {selectedRecipe.description}
                    </p>
                  </div>
                )}

                {/* Expandable Time Details */}
                {(selectedRecipe.prep_time || selectedRecipe.cook_time) && (
                  <details className="mb-6">
                    <summary className="cursor-pointer text-sm font-medium text-gray-500 uppercase tracking-wider mb-2 hover:text-gray-700">
                      Time Breakdown
                    </summary>
                    <div className="mt-2 grid grid-cols-2 gap-4">
                      {selectedRecipe.prep_time && (
                        <div>
                          <h4 className="text-sm text-gray-600">Prep Time</h4>
                          <p className="text-gray-900">{formatTime(selectedRecipe.prep_time)}</p>
                        </div>
                      )}
                      {selectedRecipe.cook_time && (
                        <div>
                          <h4 className="text-sm text-gray-600">Cook Time</h4>
                          <p className="text-gray-900">{formatTime(selectedRecipe.cook_time)}</p>
                        </div>
                      )}
                    </div>
                  </details>
                )}

                {/* Nutrients */}
                {selectedRecipe.nutrients && Object.values(selectedRecipe.nutrients).some(val => val !== null) && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">
                      Nutrition Information
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200 border border-gray-200 rounded-lg">
                        <tbody className="bg-gray-50 divide-y divide-gray-200">
                          {Object.entries(selectedRecipe.nutrients).map(([key, value]) => {
                            if (value === null) return null;
                            
                            const formatKey = (key) => {
                              return key
                                .replace(/([A-Z])/g, ' $1')
                                .replace(/^./, str => str.toUpperCase())
                                .replace('Content', '');
                            };
                            
                            return (
                              <tr key={key}>
                                <td className="px-4 py-2 text-sm font-medium text-gray-700">
                                  {formatKey(key)}
                                </td>
                                <td className="px-4 py-2 text-sm text-gray-900">
                                  {typeof value === 'number' ? value.toFixed(1) : value}
                                  {key === 'calories' ? ' cal' : 
                                   key.includes('Content') ? 'g' : ''}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
