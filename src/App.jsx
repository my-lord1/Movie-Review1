import React, { useState, useEffect } from 'react';
import { Star, Search, X, Film } from 'lucide-react';

const API_KEY = import.meta.env.VITE_API_KEY;
const BASE_URL = import.meta.env.VITE_BASE_URL;
const IMAGE_BASE_URL = import.meta.env.VITE_IMAGE_BASE_URL;

function App() {
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [genres, setGenres] = useState([]);
  const [userRatings, setUserRatings] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const savedRatings = localStorage.getItem('movieRatings');
    if (savedRatings) {
      setUserRatings(JSON.parse(savedRatings));
    }
  }, []);

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}`);
        const data = await response.json();
        setGenres(data.genres || []);
      } catch (error) {
        console.error('Error fetching genres:', error);
      }
    };
    fetchGenres();
  }, []);

  useEffect(() => {
    fetchTrendingMovies(1);
  }, []);

  const fetchTrendingMovies = async (pageNum) => {
    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}&page=${pageNum}`);
      const data = await response.json();
      if (pageNum === 1) {
        setMovies(data.results || []);
        setFilteredMovies(data.results || []);
      } else {
        setMovies(prev => [...prev, ...(data.results || [])]);
        setFilteredMovies(prev => [...prev, ...(data.results || [])]);
      }
      setTotalPages(data.total_pages || 1);
      setPage(pageNum);
    } catch (error) {
      console.error('Error fetching movies:', error);
    }
    setLoading(false);
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) {
      fetchTrendingMovies(1);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${searchTerm}&page=1`);
      const data = await response.json();
      setMovies(data.results || []);
      setFilteredMovies(data.results || []);
      setTotalPages(data.total_pages || 1);
      setPage(1);
    } catch (error) {
      console.error('Error searching movies:', error);
    }
    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const applyFilters = () => {
    let filtered = [...movies];

    if (selectedGenre) {
      filtered = filtered.filter(movie => 
        movie.genre_ids?.includes(parseInt(selectedGenre))
      );
    }

    if (selectedYear) {
      filtered = filtered.filter(movie => 
        movie.release_date?.startsWith(selectedYear)
      );
    }

    setFilteredMovies(filtered);
  };

  useEffect(() => {
    applyFilters();
  }, [selectedGenre, selectedYear, movies]);

  const handleMovieClick = async (movie) => {
    try {
      const response = await fetch(`${BASE_URL}/movie/${movie.id}?api_key=${API_KEY}&append_to_response=credits`);
      const data = await response.json();
      setSelectedMovie(data);
    } catch (error) {
      console.error('Error fetching movie details:', error);
    }
  };

  const handleRating = (movieId, rating) => {
    const newRatings = { ...userRatings, [movieId]: rating };
    setUserRatings(newRatings);
    localStorage.setItem('movieRatings', JSON.stringify(newRatings));
  };

  const renderStars = (movieId, currentRating, interactive = false) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} size={interactive ? 28 : 16}
            className={`${star <= currentRating ? 'fill-amber-400 text-amber-400 drop-shadow-sm' : 'text-gray-300'} 
                        ${interactive ? 'cursor-pointer hover:scale-125 hover:text-amber-500 transition-all duration-200' : ''}`}
            onClick={(e) => {if (interactive) {e.stopPropagation(); handleRating(movieId, star);}}}/>
        ))}
      </div>
    );
  };

  const generateYears = () => {
    const years = [];
    for (let year = 2025; year >= 1900; year--) {
      years.push(year);
    }
    return years;
  };

  const loadMore = () => {
    if (page < totalPages) {
      fetchTrendingMovies(page + 1);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-indigo-500 selection:text-white">
      <div className=" bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-900 text-white pb-24 pt-10 px-4 shadow-xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-col items-center justify-between">
          <div onClick={()=> fetchTrendingMovies(1)} className='cursor-pointer flex flex-col items-center'>
            <div className="text-4xl md:text-5xl font-extrabold mb-2 tracking-tight flex items-center gap-3">
              <Film size={40} className="text-purple-400" /> 
              Movie<span className="text-purple-400">Hub</span>
            </div>
            <p className="text-indigo-200 text-lg font-light tracking-wide">Discover. Watch. Review.</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 -mt-16 relative z-10">
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl shadow-indigo-900/10 p-6 mb-10 border border-white/20">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-2 space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Search Movies
              </label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} onKeyPress={handleKeyPress} placeholder="Find your next favorite..." 
                  className="w-full pl-4 pr-4 py-3 bg-slate-100 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all duration-200 text-slate-700"/>
                </div>
                <button onClick={handleSearch} className=" cursor-pointer bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-200 flex items-center gap-2 font-semibold">
                  <Search size={20} />
                  <span className="hidden sm:inline">Search</span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Genre
              </label>
              <div className="relative">
                <select value={selectedGenre} onChange={(e) => setSelectedGenre(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-100 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none appearance-none cursor-pointer transition-colors text-slate-700">
                  <option value="">All Genres</option>
                  {genres.map(genre => (
                    <option key={genre.id} value={genre.id}>{genre.name}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">▼</div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Year
              </label>
              <div className="relative">
                <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-100 border-transparent rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none appearance-none cursor-pointer transition-colors text-slate-700">
                  <option value="">All Years</option>
                  {generateYears().map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">▼</div>
              </div>
            </div>
          </div>
        </div>

        {loading && page === 1 ? 
        ( <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-indigo-600 mb-4"></div>
            <p className="text-indigo-900 font-medium animate-pulse">Fetching the latest blockbusters...</p>
          </div>) : 
          (<>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8 mb-12">
              {filteredMovies.map(movie => (
                <div key={movie.id} onClick={() => handleMovieClick(movie)}
                  className="group bg-white rounded-2xl shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer overflow-hidden border border-slate-100 hover:border-purple-500/40 hover:shadow-[0_0_50px_rgba(168,85,247,1)] ">
                  <div className="relative overflow-hidden aspect-[2/3]">
                    <img src={movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Image'} alt={movie.title}
                      className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 border border-white/10 shadow-lg">
                      <Star size={12} className="text-yellow-400 fill-yellow-400" /> 
                      {movie.vote_average?.toFixed(1)}
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-slate-800 text-lg mb-1 truncate leading-tight group-hover:text-indigo-600 transition-colors">{movie.title}</h3>
                    <div className="flex items-center justify-between mt-3">
                      <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded-md">
                        {movie.release_date?.split('-')[0] || 'N/A'}
                      </span>
                      <div className="scale-90 origin-right">
                        {renderStars(movie.id, userRatings[movie.id] || 0)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {page < totalPages && !loading && (
              <div className="flex justify-center pb-20">
                <button onClick={loadMore} className="group relative inline-flex items-center justify-center px-8 py-3 font-bold text-white transition-all duration-200 bg-indigo-600 font-lg rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 hover:bg-indigo-700 hover:shadow-lg hover:shadow-indigo-500/30">
                   Load More Movies
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {selectedMovie && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity" onClick={() => setSelectedMovie(null)}></div>
          <div className="relative bg-white rounded-3xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-200">
            <button onClick={() => setSelectedMovie(null)} className=" cursor-pointer absolute top-4 right-4 bg-white/50 hover:bg-white text-slate-800 rounded-full p-2 transition-colors z-20 backdrop-blur-sm">
              <X size={24} />
            </button>
            <div className="grid md:grid-cols-[2fr_3fr] gap-0">
              <div className="relative h-64 md:h-full">
                <img src={selectedMovie.poster_path ? `${IMAGE_BASE_URL}${selectedMovie.poster_path}` : 'https://via.placeholder.com/500x750?text=No+Image'} alt={selectedMovie.title} className="w-full h-full object-cover"/>
                <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/20 to-transparent"></div>
              </div>
              <div className="p-8 md:p-10 flex flex-col">
                <div className="mb-6">
                  <h2 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-2 leading-tight">{selectedMovie.title}</h2>
                  <div className="flex flex-wrap items-center gap-4 text-slate-500 text-sm font-medium">
                     <span>{selectedMovie.release_date}</span>
                     <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                     <span>{selectedMovie.runtime} min</span>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-8">
                  {selectedMovie.genres?.map(genre => (
                    <span key={genre.id} className="bg-indigo-50 text-indigo-700 border border-indigo-100 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase">
                      {genre.name}
                    </span>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex-1 flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-600 uppercase tracking-wider">TMDB Score</span>
                    <div className="flex items-center gap-2">
                      <Star className="fill-amber-400 text-amber-400" size={24} />
                      <span className="text-2xl font-black text-slate-800">{selectedMovie.vote_average?.toFixed(1)}</span>
                    </div>
                  </div>
                  
                  <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 flex-1 flex flex-col justify-center">
                    <span className="text-sm font-bold text-indigo-800 uppercase tracking-wider mb-2">Rate This Movie</span>
                    {renderStars(selectedMovie.id, userRatings[selectedMovie.id] || 0, true)}
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className="font-bold text-slate-800 mb-3 text-lg">Plot Overview</h3>
                  <p className="text-slate-600 leading-relaxed text-lg">{selectedMovie.overview}</p>
                </div>

                {selectedMovie.credits?.cast && selectedMovie.credits.cast.length > 0 && (
                  <div className="mt-auto">
                    <h3 className="font-bold text-slate-800 mb-4 text-sm uppercase tracking-wider">Top Cast</h3>
                    <div className="flex flex-wrap gap-3">
                      {selectedMovie.credits.cast.slice(0, 5).map(actor => (
                        <div key={actor.id} className="flex items-center gap-2 bg-slate-50 pr-4 pl-1 py-1 rounded-full border border-slate-100">
                           <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600">
                             {actor.name.charAt(0)}
                           </div>
                           <span className="text-sm font-medium text-slate-700">
                            {actor.name}
                          </span>
                        </div>
                      ))}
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