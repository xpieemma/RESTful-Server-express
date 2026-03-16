
import axios from 'axios';

// Create axios instance for OMDb API
const omdbClient = axios.create({
  baseURL: 'http://www.omdbapi.com/',
  timeout: 5000
});

export const searchMovies = async (req, res) => {
  try {
    const { title } = req.query;

    if (!title) {
      return res.status(400).json({ 
        error: 'Title query parameter is required',
        example: '/api/search?title=batman'
      });
    }

    console.log(`🔍 Searching for movies with title: "${title}"`);

    const response = await omdbClient.get('/', {
      params: {
        s: title,
        apikey: process.env.OMDB_API_KEY
      }
    });


    if (response.data.Response === 'False') {
      return res.status(404).json({ 
        error: 'No movies found',
        searchTerm: title
      });
    }

    // Clean up the response data
    const movies = response.data.Search.map(movie => ({
      id: movie.imdbID,
      title: movie.Title,
      year: movie.Year,
      poster: movie.Poster !== 'N/A' ? movie.Poster : null,
      type: movie.Type
    }));

    console.log(`✅ Found ${movies.length} movies for "${title}"`);

    res.json({
      searchTerm: title,
      totalResults: response.data.totalResults,
      movies
    });

  } catch (error) {
    console.error('Error searching movies:', error.message);

    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      return res.status(503).json({ 
        error: 'Movie database service unavailable',
        message: 'Please try again later'
      });
    }

    if (error.response) {
      return res.status(error.response.status).json({ 
        error: 'External API error',
        message: error.response.data.Error || 'Unknown error'
      });
    }

    res.status(500).json({ 
      error: 'Failed to search movies',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};


export const getMovieDetails = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ 
        error: 'Movie ID is required',
        example: '/api/movies/tt0372784'
      });
    }

    console.log(`🎬 Fetching details for movie ID: "${id}"`);

    
    const response = await omdbClient.get('/', {
      params: {
        i: id,
        apikey: process.env.OMDB_API_KEY,
        plot: 'short' 
      }
    });

    if (response.data.Response === 'False') {
      return res.status(404).json({ 
        error: 'Movie not found',
        movieId: id,
        message: response.data.Error
      });
    }

   
    const movieDetails = {
      id: response.data.imdbID,
      title: response.data.Title,
      year: response.data.Year,
      rated: response.data.Rated,
      released: response.data.Released,
      runtime: response.data.Runtime,
      genre: response.data.Genre?.split(', '),
      director: response.data.Director,
      writer: response.data.Writer,
      actors: response.data.Actors?.split(', '),
      plot: response.data.Plot,
      language: response.data.Language,
      country: response.data.Country,
      awards: response.data.Awards,
      poster: response.data.Poster !== 'N/A' ? response.data.Poster : null,
      ratings: response.data.Ratings,
      metascore: response.data.Metascore,
      imdbRating: response.data.imdbRating,
      imdbVotes: response.data.imdbVotes,
      type: response.data.Type,
      dvd: response.data.DVD,
      boxOffice: response.data.BoxOffice,
      production: response.data.Production,
      website: response.data.Website
    };

    console.log(`Successfully fetched details for "${response.data.Title}"`);

    res.json(movieDetails);

  } catch (error) {
    console.error('Error fetching movie details:', error.message);

    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      return res.status(503).json({ 
        error: 'Movie database service unavailable',
        message: 'Please try again later'
      });
    }

    if (error.response) {
      return res.status(error.response.status).json({ 
        error: 'External API error',
        message: error.response.data.Error || 'Unknown error'
      });
    }

    res.status(500).json({ 
      error: 'Failed to fetch movie details',
      message: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};