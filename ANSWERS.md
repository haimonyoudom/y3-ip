
# Week 13 Extra: Explain it

## 1. The N+1 problem

**Question:** `GET /books` sent 14 queries before B1 and 2 after. What is the N+1 problem? What happens to the number of queries when `pageSize` goes from 12 to 50, before and after your fix?

**Answer:** The N+1 problem is when the code runs 1 query to get a list, then 1 more query for each of the N items in it. Before the fix, a `pageSize` of 12 needed 14 queries (1 count, 1 page, 12 authors), and a `pageSize` of 50 needed 52. After the fix, the JOIN gets the books and authors together, so it is always 2 queries.

## 2. Q4 and indexes

**Question:** Q4 (`title LIKE '%moon%'`) did not get much faster with your indexes. Why not? And why not simply add an index on every column?

**Answer:** `LIKE '%moon%'` starts with `%`, so the word can be anywhere in the title and the sorted index cannot jump to it. SQLite still has to check every title. We do not index every column because each index takes space and makes every INSERT and UPDATE slower, and many would never be used.

## 3. Cache-Control

**Question:** `/genres` has `public, max-age=86400`, `/books` has `no-cache` and `/reservations` has `private, no-store`. Explain each choice in one sentence. What could go wrong if `/reservations` had `max-age=86400`?

**Answer:** `/genres` is public and almost never changes, so it can be cached for one day. `/books` can change at any time, so the browser must check with the server before reusing its copy. `/reservations` is personal data, so it must not be stored. With `max-age=86400`, the browser could show an old list for a day, or another person on a shared computer might see it.

## 4. What a tool misses

**Question:** In the starter, Lighthouse did not complain about the search box (D4), and it never noticed the card that only worked with a mouse (D6). Why can a tool miss these? Name one more check that only a person can do.

**Answer:** A tool only checks rules that it can test automatically. It accepted the placeholder as a name for the search box, and it did not know that the clickable `<div>` was meant to be a link. Only a person can really check whether an image's alt text is meaningful and helpful.

## 5. Focus in a single-page app

**Question:** Why does a single-page app need code to move the focus after a click on a link (D10), when a normal website with one HTML file per page does not?

**Answer:** In a normal website, a link loads a new HTML page, so the browser starts reading from the top by itself. A single-page app only replaces part of the same page with JavaScript, so the focus does not move to the new content. The code moves the focus to the new `<h1>`, so keyboard and screen reader users know that the page changed.
