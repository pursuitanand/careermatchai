# Architecture

CareerMatchAI is a small monorepo — one Fastify API, one Next.js app, one
shared types package — built around a single domain: "turn a resume + a job
description into concrete, actionable career guidance." That domain is used
as an excuse to exercise a realistic LangChain-backed AI product end to end:
a mocked-vs-real AI toggle, real document parsing, JWT auth, an
optional-Redis job queue, and a persistence layer that's swappable without
touching business logic.

## Request/data flow

```mermaid
flowchart LR
    Client["Next.js app\n(TanStack Query + Zustand)"]

    subgraph API["Fastify HTTP layer"]
        CORS["@fastify/cors + multipart"]
        Auth["requireAuth preHandler\n(JWT via jsonwebtoken)"]
        Routes["Route handlers\nzod .parse() validation"]
        Swagger["/api/docs\n(@fastify/swagger + swagger-ui)"]
    end

    subgraph Services["Services (business logic)"]
        AuthSvc["authService\n(bcrypt + JWT)"]
        ResumeSvc["resumeService"]
        MatchSvc["jobMatchService"]
        OtherSvc["coverLetter / interview / star /\nskillGap / ats services"]
    end

    subgraph AI["AI layer"]
        Mock{"MOCK_AI flag"}
        Fixtures["mockFixtures\n(deterministic JSON)"]
        Chains["LangChain chains\nPromptTemplate + withStructuredOutput"]
        OpenAI[("OpenAI\nChatOpenAI")]
    end

    subgraph Data["Persistence"]
        Repo["Repository&lt;T&gt; interface"]
        JsonRepo["JsonFileRepository\n(data/*.json)"]
        Prisma["Prisma schema\n(documented, not connected locally)"]
        Vector["JSON vector store\n(pgvector stand-in)"]
    end

    subgraph Async["Background work"]
        Queue["createJobQueue()"]
        Inline["Inline execution\n(no REDIS_URL)"]
        BullMQ["BullMQ + Redis\n(REDIS_URL set)"]
    end

    Parser["documentParser\n(pdf-parse / mammoth)"]

    Client -->|Bearer JWT| CORS --> Auth --> Routes
    Routes --> AuthSvc & ResumeSvc & MatchSvc & OtherSvc
    Routes -.->|upload| Parser --> ResumeSvc
    ResumeSvc & MatchSvc & OtherSvc --> Mock
    Mock -->|true, local dev default| Fixtures
    Mock -->|false| Chains --> OpenAI
    AuthSvc & ResumeSvc & MatchSvc & OtherSvc --> Repo
    Repo --> JsonRepo
    JsonRepo -.->|swap-in upgrade path| Prisma
    Chains -.-> Vector
    ResumeSvc -.-> Queue
    Queue --> Inline
    Queue -.->|optional| BullMQ
    Swagger -.->|generated from route schemas| Routes
```

## Why it's shaped this way

- **`MOCK_AI` is a service-layer branch, not a separate code path.** Every
  AI feature (`resumeService`, `jobMatchService`, `coverLetterService`,
  `interviewService`, `starService`, `skillGapService`, `atsService`) calls
  a real LangChain chain (`lib/langchain/chains/*.ts`, each a
  `PromptTemplate` + `ChatOpenAI().withStructuredOutput(zodSchema)`) and
  falls back to a fixture from `lib/mockFixtures.ts` when `env.MOCK_AI` is
  true. The chains are never stubbed themselves — only the decision to call
  them is — so flipping `MOCK_AI=false` with a real `OPENAI_API_KEY`
  activates every feature at once with no code changes.
- **Persistence is an interface, not a database call.** Every service talks
  to a `Repository<T>` (`findById`, `list`, `create`, `update`, `delete`),
  currently implemented by `JsonFileRepository<T>` reading/writing
  `data/*.json`. `apps/api/prisma/schema.prisma` documents the intended
  Postgres/pgvector shape for each entity; swapping to a
  `PrismaRepository<T>` later doesn't touch a single service or route.
- **Validation is zod everywhere, Fastify's AJV nowhere.** Routes parse
  `request.body` with the same zod schemas defined once in
  `packages/shared` and reused by the frontend's React Hook Form. Those
  schemas are also attached to `schema.body` on each route purely so
  `@fastify/swagger` can generate accurate OpenAPI docs — a no-op validator
  compiler (`app.setValidatorCompiler(() => () => true)`) stops Fastify's
  default AJV validator from *also* running and producing a second,
  differently-shaped 400 response.
- **Redis is optional, not assumed.** `lib/queue.ts` wraps BullMQ: if
  `REDIS_URL` is set, jobs go through a real BullMQ queue/worker; if not,
  `enqueue()` just runs the handler inline. Local dev never needs Redis
  running.
- **Auth is real, OAuth is a marked stub.** Email/password auth
  (`authService`) hashes with bcrypt and signs a JWT (`lib/jwt.ts`);
  `requireAuth` is a Fastify `preHandler` hook applied per route group, not
  duplicated per handler. `/auth/google` and `/auth/github` return `501`
  with a message pointing at where Better Auth/Auth.js would attach real
  OAuth credentials.
- **Document parsing is real, unconditionally.** PDF/DOCX text extraction
  (`lib/documentParser.ts`, via `pdf-parse`/`mammoth`) doesn't depend on
  `MOCK_AI` — only the LLM calls that consume the extracted text do.

## Module map

| Module | Responsibility |
| --- | --- |
| `apps/web/src/app` | Next.js App Router pages — one per feature (resumes, job-match, cover-letter, interview, star-generator, skill-gap, ats-optimizer, auth) |
| `apps/web/src/hooks` | TanStack Query hooks wrapping the typed `apiClient` |
| `apps/web/src/lib/store` | Zustand stores (`authStore` persists the JWT, `uiStore` for ephemeral UI state) |
| `apps/api/src/routes` | Fastify route handlers — zod body validation, OpenAPI schema metadata, `requireAuth` where needed |
| `apps/api/src/services` | Business logic: orchestrates repositories + the `MOCK_AI` branch into chains/fixtures |
| `apps/api/src/lib/langchain/chains` | One LangChain chain per AI feature (`PromptTemplate` + structured output) |
| `apps/api/src/lib/langchain/vectorStore.ts` | JSON cosine-similarity store standing in for pgvector locally |
| `apps/api/src/repositories` | `Repository<T>` interface + `JsonFileRepository<T>` implementation |
| `apps/api/src/lib/documentParser.ts` | PDF/DOCX → raw text |
| `apps/api/src/lib/queue.ts` | BullMQ wrapper with inline-execution fallback when Redis isn't configured |
| `apps/api/src/plugins/swagger.ts` | `@fastify/swagger` + `@fastify/swagger-ui`, mounted at `/api/docs` |
| `apps/api/prisma/schema.prisma` | Documented production Postgres/pgvector schema (not connected locally) |
| `packages/shared` | TypeScript types + zod schemas shared by both apps |
| `data/*.json` | Local "database" — one JSON file per entity, plus `uploads/` for stored resume files |
