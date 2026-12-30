# Week 13 extra: my numbers

Fill in "Before" in Part A, and "After" in Part E.

| What                                                          | How                                                       | Before                                            | After                                                                   |
| ------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------- | ----------------------------------------------------------------------- |
| SQL queries for one `GET /books`                            | `X-Query-Count` header (DevTools, Network, Headers)     | 14                                                | 2                                                                       |
| Q1 time, plan                                                 | `npm run explain` in `api/`                           | 3.93ms,SCAN books                                 | 0.13ms , SEARCH books USING COVERING INDEX books_genre_title (genre=?) |
| Q2 time, plan                                                 | `npm run explain`                                       | 4.47ms,SCAN books USE TEMP B-TREE FOR ORDER BY    | 0.01ms , SCAN books USING COVERING INDEX books_title                   |
| Q3 time, plan                                                 | `npm run explain`                                       | 2.54ms ,SCAN books  USE TEMP B-TREE FOR ORDER BY | 0.01ms, SEARCH books USING COVERING INDEX books_genre_title (genre=?)  |
| Q4 time, plan                                                 | `npm run explain`                                       | 3.52ms,SCAN BOOks                                 | 2.28ms , SCAN books USING COVERING INDEX books_title                   |
| Bytes of `GET /books?pageSize=50`                           | `curl` with `Accept-Encoding: gzip` (handout, Part A) | 7861                                              | 13520                                                                   |
| First download: `index-….js`                               | `npm run build` in `web/` (size and gzip size)        | 349.30kB, 60.14kB                                 | 101.59kB, 39.21kB                                                       |
| List page: Performance / Accessibility / Best practices / SEO | Lighthouse, Desktop                                       | 100,80,100,83                                     | 100,100,100,100                                                         |
| List page: LCP / CLS                                          | Lighthouse, Desktop                                       | 0.4s, 0                                           | 0.4s , 0                                                                |
| Book page (`/books/1`): the 4 scores                        | Lighthouse, Desktop                                       | 100,90,100,92                                     | 100,100,100,100                                                         |

Problems Lighthouse showed on the list page (Part A):

Accessibility:

- Low colour contrast on grey text (book count, author and year). Fix: D7
- Heading levels are skipped (card titles use h4). Fix: D5
- <html> has no lang attribute. Fix: D1
- Cover images have no alt. Fix: D2
- The genre ``<select></select>`` has no label. Fix: D4

SEO:

- No meta description. Fix: D1
- Cover images have no alt. Fix: D2

Problems that only the keyboard test showed (Part E):
None after the Part D fixes. Skip link, focus ring, search, opening a book, reserving, closing the notice, focus on the book title and 200% zoom all worked.


E3 (Optional): Screen reader (Narrator): the new book count and the form error were both read aloud.


Strech 

SEED_BOOKS=200000 npm run explain 

without index : it took 24ms 

with index : it took 9ms
