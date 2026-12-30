export const INDEXES: readonly string[] = [
  'CREATE INDEX books_title ON books (title)',
  'CREATE INDEX books_genre_title ON books (genre, title)',
];