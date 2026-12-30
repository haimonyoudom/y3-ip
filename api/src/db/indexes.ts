// Indexes, created when the API starts (after the books are added).
// Each one makes some reads faster, and every INSERT and UPDATE a little slower.
export const INDEXES: readonly string[] = [
  // For the whole list sorted by title (Q2)
  'CREATE INDEX books_title ON books (title)',
  // For one genre sorted by title (Q1 and Q3)
  'CREATE INDEX books_genre_title ON books (genre, title)',
];