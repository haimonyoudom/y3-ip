
# Campus Events: Questions and Answers

## 1. What is the N+1 problem? How did you see it, and how many queries did `GET /bookings` send before and after your fix?

The N+1 problem is when the code runs 1 query to get a list, then 1 more query for each of the N items in the list.

I saw it in Prisma's query log and in the code: a loop called `event.findUnique` once for every booking.

|                         | Queries                                 |
| ----------------------- | --------------------------------------- |
| Before the fix          | 1 + N (for example, 11 for 10 bookings) |
| After using `include` | 2, however many bookings there are      |

With the `relationJoins` preview feature and `relationLoadStrategy: 'join'`, it can be 1 query.

## 2. Explain the difference between `no-cache`, `no-store` and `max-age=31536000, immutable`, with one route for each.

| Cache-Control                           | Meaning                                                                                                                          | Route                   |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `no-cache`                            | The response may be stored, but must be checked with the server before reuse. If it has not changed, the server answers `304`. | `GET /events/:id`     |
| `private, no-store`                   | `no-store` means no copy is ever saved. `private` means shared caches must not store it.                                     | `GET /bookings`       |
| `public, max-age=31536000, immutable` | The file can be reused for one year without checking, because it never changes under the same name.                              | `GET /uploads/<file>` |

## 3. An index made one of your queries much faster. Why not add an index on every column?

Every index uses disk space and must be updated on each `INSERT`, `UPDATE` and `DELETE`, so writing becomes slower. The database may not even use an index, for example when the table is small or a filter matches most rows. Indexes should be added for slow, frequent queries and checked with `EXPLAIN ANALYZE`.

## 4. Name two accessibility problems that no automated tool can find.

1. **Meaningless alternative text.** A tool can check that `alt` exists, but cannot reliably tell whether it describes what matters in the picture.
2. **A confusing keyboard order.** Every control may be reachable, but the Tab order may not make sense to the user.

## 5. Why does a single-page app need code to move the focus after navigation, when a normal website does not?

A normal website loads a new document, so the browser resets the focus and the screen reader announces the new page. A single-page app only replaces part of the same document. The focus may stay on an old link or be lost, and the screen reader may not announce the change. Moving the focus to the new page's heading tells keyboard and screen reader users where they are.
