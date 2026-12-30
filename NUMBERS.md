# Week 13 extra: my numbers

Fill in "Before" in Part A, and "After" in Part E.

| What                                                          | How                                                       | Before                                            | After             |
| ------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------- | ----------------- |
| SQL queries for one `GET /books`                            | `X-Query-Count` header (DevTools, Network, Headers)     | 14                                                |                   |
| Q1 time, plan                                                 | `npm run explain` in `api/`                           | 3.93ms,SCAN books                                 |                   |
| Q2 time, plan                                                 | `npm run explain`                                       | 4.47ms,SCAN books USE TEMP B-TREE FOR ORDER BY    |                   |
| Q3 time, plan                                                 | `npm run explain`                                       | 2.54ms ,SCAN books  USE TEMP B-TREE FOR ORDER BY |                   |
| Q4 time, plan                                                 | `npm run explain`                                       | 3.52ms,SCAN BOOks                                 |                   |
| Bytes of `GET /books?pageSize=50`                           | `curl` with `Accept-Encoding: gzip` (handout, Part A) | 7861                                              |                   |
| First download: `index-….js`                               | `npm run build` in `web/` (size and gzip size)        | 349.30kB, 60.14kB                                 | 101.59kB, 39.21kB |
| List page: Performance / Accessibility / Best practices / SEO | Lighthouse, Desktop                                       | 100,80,100,83                                     |                   |
| List page: LCP / CLS                                          | Lighthouse, Desktop                                       | 0.4s, 0                                           |                   |
| Book page (`/books/1`): the 4 scores                        | Lighthouse, Desktop                                       | 100,90,100,92                                     |                   |

Problems Lighthouse showed on the list page (Part A):

Accessibility:

- Low colour contrast on grey text (book count, author and year). Fix: D7
- Heading levels are skipped (card titles use h4). Fix: D5
- <html> has no lang attribute. Fix: D1
- Cover images have no alt. Fix: D2
- The genre <select></select> has no label. Fix: D4

SEO:

- No meta description. Fix: D1
- Cover images have no alt. Fix: D2

Problems that only the keyboard test showed (Part E):
