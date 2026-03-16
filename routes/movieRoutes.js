
import express from 'express';
import { searchMovies, getMovieDetails } from '../controllers/movieController.js';

const router = express.Router();

router.get('/api/search', searchMovies);

router.get('/api/movies/:id', getMovieDetails);

export default router;