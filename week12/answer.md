# Answer Sheet

## 1. Why do `findMany` and `count` run in one transaction? What could go wrong if they did not?

They run in one transaction so the list of records and the total count
are read consistently. For example, `findMany` might return 10 records,
but another user could add or delete a record before `count` runs. The
response could then contain a list and a total that describe different
database states.

Without a transaction, pagination information could be inaccurate, such
as showing a total that does not match the records returned. A
transaction helps keep the two database operations together and
consistent (depending on the database's transaction isolation level).

## 2. A client sends `sort=passwordHash`. What would happen without the `@IsIn` check?

Without the `@IsIn` validation, the client could choose a database field
that the API did not intend to expose for sorting. The query might sort
by the sensitive `passwordHash` field, potentially revealing information
through the order of returned users. It could also cause an
invalid-field or database error if the requested field does not exist.

The `@IsIn` check acts as an allowlist: only approved sort fields are
accepted.

## 3. Name three ways to tell a file's type: the file name, the Content-Type header, and the first bytes. Which can the client fake, and which does our API trust?

-   **File name / extension:** For example, `photo.png`. The client can
    rename a file and fake its extension.
-   **Content-Type header:** For example, `image/png`. The client sends
    this header, so it can also be faked.
-   **First bytes / file signature (magic bytes):** Many file formats
    begin with recognisable byte patterns. This is harder for a client
    to fake accidentally and is more reliable than the name or header,
    although it is not a complete security check by itself.

The API should not trust the file name or Content-Type header alone. It
should inspect the file contents (including its signature) and apply the
server's allowed-type and size checks. If the lab implementation
specifically checks the first bytes, that is the type evidence it
trusts.

## 4. Why does the request logger not log request bodies or the Authorization header?

Request bodies may contain private information, such as passwords,
personal details, or payment data. The `Authorization` header may
contain a bearer token that lets someone access an account or API.

Logging these values could expose sensitive data in log files. The
logger should record useful debugging information, such as the method,
URL, status code, and duration, while leaving secrets and private
request data out.

## 5. The search box waits 300 ms before it asks the server, and the store ignores out-of-date answers. Describe the bug each one prevents.

-   **300 ms debounce:** Prevents the client from sending a request for
    every keystroke. Without it, typing a word could trigger many
    unnecessary requests, increasing server load and making the
    interface less efficient.
-   **Ignoring out-of-date answers:** Prevents an older, slower search
    response from overwriting a newer result. For example, a request for
    `ca` might finish after a request for `cat`. The store should keep
    the latest search result, not replace it with the older `ca` result.

------------------------------------------------------------------------


