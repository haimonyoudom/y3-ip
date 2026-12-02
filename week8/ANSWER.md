
# Week 08 – Answers

### 1. Give one request on the Campus Events API that returns 401 and one that returns 403. What is the difference?

A request to `GET /auth/me` without a valid JWT token returns **401 Unauthorized**. A request to `POST /events` with a valid STUDENT token returns **403 Forbidden** if the endpoint requires the ORGANISER role. 401 means the user is not properly authenticated, while 403 means the user is authenticated but does not have permission.

### 2. The database leaks. Why can the attacker not log in as Dara, even though they have her passwordHash? What would change if we had used SHA-256 without a salt?

The attacker cannot directly log in because `passwordHash` is not the original password. The application uses a password-hashing algorithm such as bcrypt to verify the password, and the attacker would need to guess the original password. If we used SHA-256 without a salt, attackers could use precomputed rainbow tables and compare common password hashes more easily.

### 3. The JWT payload says "role": "STUDENT". A student edits it to ORGANISER and sends it. Which line of code refuses it, and why?

The `JwtStrategy` validation code verifies the JWT signature using the server's secret key. If the student changes the role in the JWT payload, the signature becomes invalid, so the server rejects the token. The server trusts the verified token, not an edited payload.

### 4. The Vue router guard already hides /events/new from students. Why must the API check the role again?

The Vue router guard only controls what users can access through the frontend navigation. An attacker can bypass the frontend and send HTTP requests directly to the API using tools such as Postman. Therefore, the API must use authentication and role guards to enforce permissions securely.

### 5. We keep the token in localStorage. What can an XSS attack do with it, and what would an httpOnly cookie change?

If an attacker successfully performs an XSS attack, malicious JavaScript can read a JWT stored in `localStorage` and steal it. The attacker could then use the stolen token to make requests as that user until it expires or is invalidated. An `httpOnly` cookie prevents JavaScript from reading the cookie, reducing token theft through XSS, although XSS can still perform actions through the victim's browser.
