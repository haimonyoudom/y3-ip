
# Week 10: Playwright E2E Tests (Campus Events)

Answers to the reflection questions for the Playwright lab.

## 1. In Part D the events were created through the API but booked through the page. Why not everything through the page? Why not everything through the API?

**Why not everything through the page?**
Creating an event through the form is slow and fragile. If the form breaks, every test that only needs an event fails too. Each test should fail for one reason only, so setup that is not under test goes through the API, which is fast and independent of the UI.

**Why not everything through the API?**
Then no browser is involved and nothing the user sees is tested: the form, the validation messages, the redirects, the button states. That is an API test, not an end-to-end test.

**Rule used:** the page is used for the behaviour under test, and the API for everything that only prepares it. D5 is the one test that goes through the UI for the whole journey, on purpose, to prove the full flow works.

## 2. The 47 Vue component tests pass with a fake API. Name one bug that only a Playwright test can find, and say why the component tests miss it.

**Bug example:** the frontend sends the booking to `/events/5/booking` while the backend route is `/events/5/bookings`. Other examples are the frontend reading `data.seats` while the API returns `seatsBooked`, or the browser blocking the request with CORS because the API does not allow the frontend's origin.

**Why component tests miss it:** the fake API is written by the same person who wrote the component, so it agrees with the component's wrong assumption. There is no real server, no real browser networking, no CORS, and no real router or storage. Playwright runs the real frontend against the real backend, so a mismatch between the two shows up.

## 3. Why is `await expect(page).toHaveURL('/my-bookings')` reliable when `expect(page.url()).toContain('/my-bookings')` is not?

- `page.url()` is read **once**, at that instant. A redirect after a click happens a moment later, so the test may read the old URL and fail, or become flaky.
- `await expect(page).toHaveURL(...)` is a web-first assertion. It **retries** until the URL matches or the timeout ends, so it waits for the navigation.
- It also gives a clearer error (expected vs received URL), and it is stricter: `toContain('/my-bookings')` would also match `/my-bookings-old`.

## 4. A test passes alone and fails when the whole suite runs. Give two possible causes and how to find which one it is.

**Cause 1: shared data or state.**
Another test left data behind (extra bookings on the same user, an event with the same title, seats used up), or changed state this test assumes, such as an empty `/my-bookings`. Tests running in parallel can also touch the same user or event.

**Cause 2: timing or order.**
With many tests running at once the machine and API are slower, so a missing wait or a too-early read (like `page.url()`) fails only under load. Port or server conflicts (such as `EADDRINUSE`) are another example.

**How to find which one:**

| Check                                                          | What it tells you                                                    |
| -------------------------------------------------------------- | -------------------------------------------------------------------- |
| Run with `--workers=1`                                       | Passes: parallelism or shared data. Still fails: look at test order. |
| Run a subset with `--grep` together with the tests before it | Finds the test that leaves state behind.                             |
| Run alone with `--repeat-each=20`                            | Fails sometimes: flaky timing.                                       |
| Run with `--trace on` and open the trace of the failing run  | Shows what the page displayed and what data it had.                  |

## 5. E2 mocks the booking request. What does that test prove, and what does it not prove?

**It proves:** if the API answers 409 with `{ statusCode: 409, message: 'Only 1 seat(s) left', error: 'Conflict' }`, the page shows the message and the Book button is enabled again. In other words, the frontend handles an error response correctly.

**It does not prove:**

- that the real backend ever returns a 409, or in that format, when seats run out;
- the real booking logic or the database;
- that the frontend sends the right request (the mock accepts anything on that URL).

That is why D3 and D5 use the real API. E2 covers an error path that is hard to produce reliably otherwise.
