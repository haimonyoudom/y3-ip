# Explain It

1. Unit tests with a fake PrismaService can miss real database constraints and migration issues, as well as SQL/Prisma adapter or transaction behavior at runtime. Database or integration tests, including the e2e suite, can find these problems.
2. The e2e tests use a separate database so they cannot destroy development data, and `beforeEach` resets it to a known seed state. They run one file at a time to avoid concurrent tests sharing and mutating the same database.
3. Two simultaneous requests can both pass a pre-create lookup before either insert exists. A unique constraint in the database makes one insert win and rejects the duplicate atomically, while the application translates that rejection to 409.
4. Coverage does not prove correctness or absence of bugs. A service could execute every line while not checking an edge case, for example an off-by-one capacity rule or an unexpected database error shape.
5. The component test checks the API payload and visible user outcome rather than implementation variables, making it resilient to refactoring. It verifies behavior the user and API depend on instead of a private Vue state detail.

g
