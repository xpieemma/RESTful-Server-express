import express from 'express';
import movieRoutes from './routes/movieRoutes.js';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
console.log('Environment check:');
console.log('- OMDB_API_KEY exists:', !!process.env.OMDB_API_KEY);
console.log('- OMDB_API_KEY length:', process.env.OMDB_API_KEY?.length || 0);
console.log('- NODE_ENV:', process.env.NODE_ENV);
console.log('- PORT:', process.env.PORT);

app.use(express.json());

app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});


app.use('/api', movieRoutes);


app.get('/', (req, res) => {
  res.json({
    message: '🎬 Movie Finder API',
    version: '1.0.0',
    endpoints: {
      search: '/api/search?title={movie_title}',
      details: '/api/movies/{imdb_id}'
    },
    examples: {
      search: '/api/search?title=batman',
      details: '/api/movies/tt0372784'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════════════╗
  ║     🎬 Movie Finder API                        ║
  ╠════════════════════════════════════════════════╣
  ║  Port: ${PORT}                                    ║
  ║  Environment: ${process.env.NODE_ENV || 'development'}                      ║
  ║                                                ║
  ║  Test each endpoint:                           ║
  ║  http://localhost:${PORT}/api/search?title=batman ║
  ║  http://localhost:${PORT}/api/movies/tt0372784    ║
  ╚════════════════════════════════════════════════╝
  `);
});