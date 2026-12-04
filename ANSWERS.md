# Week 9 Answers

## 1. Why does Prisma's `contains` stop SQL injection, when the hand-written query did not? What does the database receive in each case?

The hand-written query built one SQL string with the user's input pasted inside it, so the database received finished SQL text such as `... title ILIKE '%' OR '1'='1%' ...`. The attacker's quote closed the string and the rest was parsed as SQL code. With `contains`, Prisma sends the query with a placeholder (like `ILIKE $1`) and the search text as a separate parameter. The database treats that value only as data, so `' OR '1'='1` is searched as plain text and can never become SQL.

## 2. The API has a ValidationPipe with `whitelist: true`. Why did it not stop the role field, and what change made it stop it?

`whitelist: true` only removes properties that are not declared in the DTO. The register DTO declared `role`, so the pipe saw it as an allowed field and let it through, and the service saved it. Removing `role` from the DTO (and setting the role on the server, as STUDENT) fixed it, because now the pipe strips the field before it reaches the service.

## 3. Our API takes the token from the Authorization header, not from a cookie. Why does that protect us from CSRF? What would we need if we moved the token to a cookie?

A browser attaches cookies automatically to every request to a site, even one started by a malicious page, but it never adds an `Authorization` header by itself. Our front-end code adds the header on purpose, so a forged request from another site arrives without a token and is rejected. If we moved the token to a cookie, we would need CSRF protection: `SameSite` on the cookie (Lax or Strict), plus a CSRF token or an origin check on state-changing requests, and also `HttpOnly` and `Secure` flags.

## 4. The CORS test still gets a 200 from the evil origin. So what does CORS protect, and what does it not protect?

CORS is enforced by the browser: it decides whether JavaScript on one origin may read a response from another origin. The server still answers any request, which is why a test or curl gets a 200, but a browser on `evil.example` will not give that page the response unless the server allows it. CORS does not protect the API from direct requests (curl, scripts, other servers), and it is not authentication or authorization, so we still need tokens, ownership checks and rate limits.

## 5. Behind Nginx on the VPS every request comes from 127.0.0.1. What happens to the rate limit, and how do you fix it?

The rate limit counts requests per client IP, and behind Nginx every request appears to come from 127.0.0.1. So all users share one counter: five failed logins from one person could lock out everyone, and an attacker is not limited per person. The fix is to have Nginx send the real address in `X-Forwarded-For` (`proxy_set_header X-Forwarded-For $remote_addr;`) and tell Express to trust the proxy with `app.set('trust proxy', 1)`, so the throttler reads the real client IP.
