import { JsonObject } from 'swagger-ui-express'

const PORT = process.env.PORT || 5000

export const openApiSpec: JsonObject = {
    openapi: '3.0.3',
    info: {
        title: 'BNCC.in API',
        version: '1.0.0',
        description: [
            'REST API documentation for BNCC.in, the URL shortener and QR code service maintained by Bina Nusantara Computer Club (BNCC).',
            '',
            '### Environment access',
            'This interactive specification is mounted only when `NODE_ENV !== "production"` at `/api-docs` (UI) and `/api-docs.json` (raw OpenAPI JSON). It is disabled in production builds.',
            '',
            '### HTTP status color legend',
            '- **2xx (Green):** Request succeeded or resource created.',
            '- **3xx (Yellow):** Browser redirect, used by OAuth 2.0 sign-in and callback flows.',
            '- **4xx / 5xx (Red):** Client validation, authentication, rate-limit, missing resource, or server error.',
            '',
            '### Authentication notes',
            'Protected endpoints accept a JWT via `Authorization: Bearer <token>`. Note that `optionalAuthMiddleware` is used on creation routes (`POST /api/links`, `POST /api/qrs`) to allow anonymous creation with `userId: null`, while `/api/auth/me`, listing, editing, and analytics routes use `requireAuthMiddleware` and return `401` when unauthenticated.',
        ].join('\n'),
        contact: {
            name: 'BNCC Research and Development',
            email: 'rnd@bncc.net',
            url: 'https://bncc.net',
        },
    },
    servers: [
        {
            url: `http://localhost:${PORT}`,
            description: 'Local development server',
        },
    ],
    tags: [
        {
            name: 'System',
            description: 'Service status and health check endpoints.',
        },
        {
            name: 'Authentication',
            description: 'Manual account registration, email/password login, and active session inspection.',
        },
        {
            name: 'OAuth',
            description: 'Google and GitHub OAuth 2.0 initiation and callback redirects (3xx responses).',
        },
        {
            name: 'Password Recovery',
            description: 'Password reset token email request and password update.',
        },
        {
            name: 'Links',
            description: 'Shortened URL creation, listing by authenticated owner, and editing.',
        },
        {
            name: 'QR Codes',
            description: 'Standalone QR code generation, listing by authenticated owner, and editing.',
        },
        {
            name: 'Redirect',
            description: 'Public shortlink resolution, expiration check, passcode verification, and brute-force rate limiting.',
        },
        {
            name: 'Analytics',
            description: 'Per-link click breakdown (date, region, referrer) and account-level click totals.',
        },
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                description: 'JWT returned by `POST /auth/login` or OAuth callbacks (`?token=<jwt>`). Pass as `Authorization: Bearer <token>`.',
            },
        },
        schemas: {
            MessageResponse: {
                type: 'object',
                required: ['message'],
                properties: {
                    message: {
                        type: 'string',
                        example: 'Operation completed successfully.',
                    },
                },
            },
            ErrorResponse: {
                type: 'object',
                required: ['message'],
                properties: {
                    message: {
                        type: 'string',
                        example: 'Unauthorized',
                    },
                },
            },
            User: {
                type: 'object',
                properties: {
                    _id: { type: 'string', example: '67f1a2b3c4d5e6f7a8b9c0d1' },
                    userId: { type: 'integer', example: 42 },
                    fullName: { type: 'string', example: 'Budi Santoso' },
                    email: { type: 'string', format: 'email', example: 'budi@bncc.net' },
                    resetToken: { type: 'string', nullable: true, example: null },
                    resetTokenExpiry: { type: 'string', format: 'date-time', nullable: true, example: null },
                },
            },
            QRSettings: {
                type: 'object',
                properties: {
                    enabled: { type: 'boolean', example: true },
                    qrColor: { type: 'string', example: '#0054A5' },
                    showLogo: { type: 'boolean', example: true },
                },
            },
            Link: {
                type: 'object',
                properties: {
                    _id: { type: 'string', example: '67f1a2b3c4d5e6f7a8b9c0e2' },
                    userId: { type: 'integer', nullable: true, example: 42 },
                    title: { type: 'string', nullable: true, example: 'BNCC TechnoScape Registration' },
                    originalUrl: { type: 'string', format: 'uri', example: 'https://bncc.net/technoscape' },
                    customUrl: { type: 'string', example: 'technoscape2026' },
                    shortenLink: { type: 'string', format: 'uri', example: 'https://bncc.in/technoscape2026' },
                    qr: { $ref: '#/components/schemas/QRSettings' },
                    code: { type: 'string', nullable: true, example: 'BNCC26' },
                    expirationDate: { type: 'string', nullable: true, example: '2026-12-31T23:59:59.000Z' },
                    createdAt: { type: 'string', format: 'date-time', example: '2026-04-01T08:00:00.000Z' },
                    updatedAt: { type: 'string', format: 'date-time', example: '2026-04-01T08:00:00.000Z' },
                },
            },
            QRCode: {
                type: 'object',
                properties: {
                    _id: { type: 'string', example: '67f1a2b3c4d5e6f7a8b9c0f3' },
                    userId: { type: 'integer', nullable: true, example: 42 },
                    title: { type: 'string', nullable: true, example: 'Event Check-in QR' },
                    originalUrl: { type: 'string', format: 'uri', example: 'https://bncc.net' },
                    qrColor: { type: 'string', example: '#0054A5' },
                    showLogo: { type: 'boolean', example: true },
                    createdAt: { type: 'string', format: 'date-time', example: '2026-04-01T08:00:00.000Z' },
                    updatedAt: { type: 'string', format: 'date-time', example: '2026-04-01T08:00:00.000Z' },
                },
            },
            StatsCount: {
                type: 'object',
                properties: {
                    clicks: { type: 'integer', example: 24 },
                    uniqueUsers: { type: 'integer', example: 18 },
                },
            },
            AnalyticsData: {
                type: 'object',
                properties: {
                    linkId: { type: 'string', example: '67f1a2b3c4d5e6f7a8b9c0e2' },
                    totalClicks: { type: 'integer', example: 120 },
                    uniqueUsers: { type: 'integer', example: 85 },
                    byDate: {
                        type: 'object',
                        additionalProperties: { $ref: '#/components/schemas/StatsCount' },
                        example: { '2026-04-01': { clicks: 40, uniqueUsers: 32 } },
                    },
                    byCountry: {
                        type: 'object',
                        additionalProperties: { $ref: '#/components/schemas/StatsCount' },
                        example: { Indonesia: { clicks: 110, uniqueUsers: 79 } },
                    },
                    byCity: {
                        type: 'object',
                        additionalProperties: { $ref: '#/components/schemas/StatsCount' },
                        example: { Jakarta: { clicks: 95, uniqueUsers: 68 } },
                    },
                    byReferrer: {
                        type: 'object',
                        additionalProperties: { $ref: '#/components/schemas/StatsCount' },
                        example: { 'instagram.com': { clicks: 60, uniqueUsers: 45 } },
                    },
                },
            },
            AnalyticsSummary: {
                type: 'object',
                properties: {
                    totalClicks: { type: 'integer', example: 540 },
                    totalUniqueUsers: { type: 'integer', example: 312 },
                    totalLinks: { type: 'integer', example: 14 },
                    linksWithClicks: { type: 'integer', example: 11 },
                },
            },
        },
    },
    paths: {
        '/': {
            get: {
                tags: ['System'],
                summary: 'API root status',
                description: 'Returns basic service metadata to confirm the backend process is running.',
                operationId: 'getApiStatus',
                responses: {
                    '200': {
                        description: 'Service is running.',
                        content: {
                            'application/json': {
                                example: {
                                    status: 'OK',
                                    message: 'BNCC.in API is running',
                                    version: '1.0.0',
                                    timestamp: '2026-04-01T10:15:30.000Z',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/health': {
            get: {
                tags: ['System'],
                summary: 'Health check',
                description: 'Lightweight liveness probe for container or load balancer checks.',
                operationId: 'getHealth',
                responses: {
                    '200': {
                        description: 'Service is healthy.',
                        content: {
                            'application/json': {
                                example: { status: 'healthy' },
                            },
                        },
                    },
                },
            },
        },
        '/auth/register': {
            post: {
                tags: ['Authentication'],
                summary: 'Register a new user account',
                description: 'Creates a manual account with bcrypt-hashed password and auto-incremented `userId`.',
                operationId: 'registerUser',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['fullName', 'email', 'password'],
                                properties: {
                                    fullName: { type: 'string', example: 'Budi Santoso' },
                                    email: { type: 'string', format: 'email', example: 'budi@bncc.net' },
                                    password: { type: 'string', minLength: 6, example: 'SecretPass123' },
                                },
                            },
                            examples: {
                                validRegistration: {
                                    summary: 'Valid registration payload',
                                    value: {
                                        fullName: 'Budi Santoso',
                                        email: 'budi@bncc.net',
                                        password: 'SecretPass123',
                                    },
                                },
                                duplicateEmail: {
                                    summary: 'Email already registered (triggers 400)',
                                    value: {
                                        fullName: 'Budi Santoso',
                                        email: 'existing@bncc.net',
                                        password: 'SecretPass123',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': {
                        description: 'Account created.',
                        content: {
                            'application/json': {
                                example: {
                                    message: 'User registered successfully!',
                                    userId: 42,
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Invalid registration input or email is already registered.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                examples: {
                                    emailTaken: {
                                        summary: 'Email already registered',
                                        value: {
                                            message: 'Hey, this email is already registered. Please try logging in.',
                                        },
                                    },
                                    invalidInput: {
                                        summary: 'Validation error (invalid email, short password, or empty name)',
                                        value: {
                                            message: 'Password must be at least 6 characters',
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '429': {
                        description: 'Too many registration requests from this IP.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: {
                                    message: 'Too many registration attempts. Please try again in 15 minutes.',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Unexpected server error during registration.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: {
                                    message: 'Registration failed. Please try again later.',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/auth/login': {
            post: {
                tags: ['Authentication'],
                summary: 'Log in with email and password',
                description: 'Validates credentials and returns a JWT valid for 3 days.',
                operationId: 'loginUser',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email', 'password'],
                                properties: {
                                    email: { type: 'string', format: 'email', example: 'budi@bncc.net' },
                                    password: { type: 'string', example: 'SecretPass123' },
                                },
                            },
                            examples: {
                                validCredentials: {
                                    summary: 'Valid login payload',
                                    value: {
                                        email: 'budi@bncc.net',
                                        password: 'SecretPass123',
                                    },
                                },
                                wrongPassword: {
                                    summary: 'Invalid password (triggers 400)',
                                    value: {
                                        email: 'budi@bncc.net',
                                        password: 'WrongPassword',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Authentication succeeded.',
                        content: {
                            'application/json': {
                                example: {
                                    token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example.signature',
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Validation error, invalid credentials, account not found, or OAuth-only account.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                examples: {
                                    validationError: {
                                        summary: 'Missing or invalid email/password format',
                                        value: {
                                            message: 'Invalid email address',
                                        },
                                    },
                                    accountNotFound: {
                                        summary: 'Account not found',
                                        value: {
                                            message: 'Hmm… we can’t find your account in our system. Please try again.',
                                        },
                                    },
                                    socialLoginOnly: {
                                        summary: 'Account registered via Google or GitHub',
                                        value: {
                                            message: 'This account was created using Google/GitHub. Please sign in with that provider.',
                                        },
                                    },
                                    invalidCredentials: {
                                        summary: 'Password mismatch',
                                        value: {
                                            message: 'Oops! Your email or password is incorrect. Please try again.',
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '429': {
                        description: 'Too many login attempts from this IP.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: {
                                    message: 'Too many login attempts. Please try again in 15 minutes.',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Unexpected server error.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: {
                                    message: 'Server error. Please try again later.',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/api/auth/me': {
            get: {
                tags: ['Authentication'],
                summary: 'Get current authenticated user',
                description: 'Verifies the Bearer JWT via `requireAuthMiddleware` and returns the user profile without the password field.',
                operationId: 'getCurrentUser',
                security: [{ bearerAuth: [] }],
                responses: {
                    '200': {
                        description: 'Authenticated user profile.',
                        content: {
                            'application/json': {
                                example: {
                                    user: {
                                        _id: '67f1a2b3c4d5e6f7a8b9c0d1',
                                        userId: 42,
                                        fullName: 'Budi Santoso',
                                        email: 'budi@bncc.net',
                                        resetToken: null,
                                        resetTokenExpiry: null,
                                    },
                                },
                            },
                        },
                    },
                    '401': {
                        description: 'Missing, invalid, or expired Bearer token.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Unauthorized' },
                            },
                        },
                    },
                },
            },
        },
        '/auth/google': {
            get: {
                tags: ['OAuth'],
                summary: 'Start Google OAuth 2.0 login',
                description: 'Redirects the browser to Google OAuth consent screen (`profile` and `email` scopes).',
                operationId: 'startGoogleOAuth',
                responses: {
                    '302': {
                        description: 'Redirects to Google OAuth authorization endpoint.',
                        headers: {
                            Location: {
                                description: 'Google OAuth consent URL.',
                                schema: {
                                    type: 'string',
                                    example: 'https://accounts.google.com/o/oauth2/v2/auth?response_type=code&scope=profile%20email',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/auth/google/callback': {
            get: {
                tags: ['OAuth'],
                summary: 'Google OAuth 2.0 callback',
                description: 'Handles Google OAuth response, signs a 3-day JWT on success, and redirects back to the frontend.',
                operationId: 'googleOAuthCallback',
                parameters: [
                    {
                        name: 'code',
                        in: 'query',
                        required: false,
                        description: 'Authorization code returned by Google.',
                        schema: { type: 'string', example: '4/0AeaYSHExampleCode' },
                    },
                ],
                responses: {
                    '302': {
                        description: 'Redirects to `${FRONTEND_URL}?token=<jwt>` on success, or `${FRONTEND_URL}/login?error=google_failed` on failure.',
                        headers: {
                            Location: {
                                description: 'Frontend destination URL with JWT token or error query.',
                                schema: {
                                    type: 'string',
                                    example: 'http://localhost:3000?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/auth/github': {
            get: {
                tags: ['OAuth'],
                summary: 'Start GitHub OAuth 2.0 login',
                description: 'Redirects the browser to GitHub OAuth consent screen (`user:email` scope).',
                operationId: 'startGithubOAuth',
                responses: {
                    '302': {
                        description: 'Redirects to GitHub OAuth authorization endpoint.',
                        headers: {
                            Location: {
                                description: 'GitHub OAuth consent URL.',
                                schema: {
                                    type: 'string',
                                    example: 'https://github.com/login/oauth/authorize?response_type=code&scope=user%3Aemail',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/auth/github/callback': {
            get: {
                tags: ['OAuth'],
                summary: 'GitHub OAuth 2.0 callback',
                description: 'Handles GitHub OAuth response, signs a 3-day JWT on success, and redirects back to the frontend.',
                operationId: 'githubOAuthCallback',
                parameters: [
                    {
                        name: 'code',
                        in: 'query',
                        required: false,
                        description: 'Authorization code returned by GitHub.',
                        schema: { type: 'string', example: 'gho_exampleCode123' },
                    },
                ],
                responses: {
                    '302': {
                        description: 'Redirects to `${FRONTEND_URL}?token=<jwt>` on success, or `${FRONTEND_URL}/login?error=github_failed` on failure.',
                        headers: {
                            Location: {
                                description: 'Frontend destination URL with JWT token or error query.',
                                schema: {
                                    type: 'string',
                                    example: 'http://localhost:3000?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/auth/forgot-password': {
            post: {
                tags: ['Password Recovery'],
                summary: 'Request a password reset email',
                description: 'Generates a 15-minute reset token, saves it to the user record, and sends a reset link (`${FRONTEND_URL}/reset-password?token=<token>`) via email.',
                operationId: 'forgotPassword',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['email'],
                                properties: {
                                    email: { type: 'string', format: 'email', example: 'budi@bncc.net' },
                                },
                            },
                            examples: {
                                validEmail: {
                                    summary: 'Registered email',
                                    value: { email: 'budi@bncc.net' },
                                },
                                missingEmail: {
                                    summary: 'Empty payload (triggers 400)',
                                    value: {},
                                },
                                unregisteredEmail: {
                                    summary: 'Unknown email (still returns generic 200)',
                                    value: { email: 'nobody@bncc.net' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Generic confirmation returned whether or not the email exists (anti-email-enumeration).',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: {
                                    message: 'If that email address is registered, you will receive a reset link shortly.',
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Email field is missing or invalid.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: {
                                    message: 'Hey, don’t forget input your email <3',
                                },
                            },
                        },
                    },
                    '429': {
                        description: 'Too many password reset requests from this IP.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: {
                                    message: 'Too many password reset requests. Please try again in 15 minutes.',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Failed to generate token or send reset email.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: {
                                    message: 'Oops! Failed to send the reset link. Please try again.',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/auth/reset-password': {
            post: {
                tags: ['Password Recovery'],
                summary: 'Reset password using a reset token',
                description: 'Verifies that the token exists and has not expired, hashes the new password, and clears the reset token.',
                operationId: 'resetPassword',
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['token', 'password'],
                                properties: {
                                    token: { type: 'string', example: 'a1b2c3d4e5f6resetToken' },
                                    password: { type: 'string', minLength: 6, example: 'NewSecretPass123' },
                                },
                            },
                            examples: {
                                validReset: {
                                    summary: 'Valid reset token and new password',
                                    value: {
                                        token: 'a1b2c3d4e5f6resetToken',
                                        password: 'NewSecretPass123',
                                    },
                                },
                                missingToken: {
                                    summary: 'Missing token (triggers 400)',
                                    value: {
                                        password: 'NewSecretPass123',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Password updated.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: {
                                    message: 'Success! You can now log in with your new password.',
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Missing token/password or token is invalid/expired.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                examples: {
                                    missingFields: {
                                        summary: 'Missing token or password',
                                        value: {
                                            message: 'Token and password are required',
                                        },
                                    },
                                    expiredToken: {
                                        summary: 'Invalid or expired reset token',
                                        value: {
                                            message: 'Oops! The reset link has expired. Please request a new one.',
                                        },
                                    },
                                    shortPassword: {
                                        summary: 'Password shorter than 6 characters',
                                        value: {
                                            message: 'Password must be at least 6 characters',
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '429': {
                        description: 'Too many password reset attempts from this IP.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: {
                                    message: 'Too many password reset requests. Please try again in 15 minutes.',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error while saving the new password.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: {
                                    message: 'Uh-oh! Password reset didn’t work. Please try again.',
                                },
                            },
                        },
                    },
                },
            },
        },
        '/api/links': {
            post: {
                tags: ['Links'],
                summary: 'Create a shortened link',
                description: 'Creates a shortened link (`https://bncc.in/<customUrl>`). Works with or without a Bearer token; authenticated requests attach `userId` and auto-generate a default title when `title` is empty.',
                operationId: 'createLink',
                security: [{ bearerAuth: [] }, {}],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['originalUrl', 'customUrl'],
                                properties: {
                                    title: { type: 'string', example: 'BNCC TechnoScape Registration' },
                                    originalUrl: { type: 'string', format: 'uri', example: 'https://bncc.net/technoscape' },
                                    customUrl: { type: 'string', example: 'technoscape2026' },
                                    code: { type: 'string', nullable: true, example: 'BNCC26' },
                                    expirationDate: { type: 'string', nullable: true, example: '2026-12-31T23:59:59.000Z' },
                                    qr: { $ref: '#/components/schemas/QRSettings' },
                                },
                            },
                            examples: {
                                validLink: {
                                    summary: 'Valid shortened link with QR and passcode',
                                    value: {
                                        title: 'BNCC TechnoScape Registration',
                                        originalUrl: 'https://bncc.net/technoscape',
                                        customUrl: 'technoscape2026',
                                        code: 'BNCC26',
                                        expirationDate: '2026-12-31T23:59:59.000Z',
                                        qr: {
                                            enabled: true,
                                            qrColor: '#0054A5',
                                            showLogo: true,
                                        },
                                    },
                                },
                                duplicateCustomUrl: {
                                    summary: 'Already taken customUrl (triggers 400)',
                                    value: {
                                        originalUrl: 'https://bncc.net',
                                        customUrl: 'technoscape2026',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': {
                        description: 'Shortened link created.',
                        content: {
                            'application/json': {
                                example: {
                                    message: 'Link created successfully',
                                    link: {
                                        _id: '67f1a2b3c4d5e6f7a8b9c0e2',
                                        userId: 42,
                                        title: 'BNCC TechnoScape Registration',
                                        originalUrl: 'https://bncc.net/technoscape',
                                        customUrl: 'technoscape2026',
                                        shortenLink: 'https://bncc.in/technoscape2026',
                                        code: 'BNCC26',
                                        expirationDate: '2026-12-31T23:59:59.000Z',
                                        qr: { enabled: true, qrColor: '#0054A5', showLogo: true },
                                        createdAt: '2026-04-01T08:00:00.000Z',
                                        updatedAt: '2026-04-01T08:00:00.000Z',
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Invalid URL/slug, reserved slug, or custom link already in use.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Custom link is already in use' },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error while saving the link.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: { message: 'Server error' },
                            },
                        },
                    },
                },
            },
            get: {
                tags: ['Links'],
                summary: 'List all links owned by the authenticated user',
                description: 'Returns all shortened links belonging to the authenticated user, sorted newest first.',
                operationId: 'listUserLinks',
                security: [{ bearerAuth: [] }],
                responses: {
                    '200': {
                        description: 'Array of links owned by the user.',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'array',
                                    items: { $ref: '#/components/schemas/Link' },
                                },
                                example: [
                                    {
                                        _id: '67f1a2b3c4d5e6f7a8b9c0e2',
                                        userId: 42,
                                        title: 'BNCC TechnoScape Registration',
                                        originalUrl: 'https://bncc.net/technoscape',
                                        customUrl: 'technoscape2026',
                                        shortenLink: 'https://bncc.in/technoscape2026',
                                        code: null,
                                        expirationDate: null,
                                        qr: { enabled: false, qrColor: '#000000', showLogo: false },
                                        createdAt: '2026-04-01T08:00:00.000Z',
                                        updatedAt: '2026-04-01T08:00:00.000Z',
                                    },
                                ],
                            },
                        },
                    },
                    '401': {
                        description: 'Missing or invalid Bearer token.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Unauthorized' },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: { message: 'Server error' },
                            },
                        },
                    },
                },
            },
        },
        '/api/links/{id}': {
            put: {
                tags: ['Links'],
                summary: 'Update an existing shortened link',
                description: 'Updates fields on a link owned by the authenticated user. Checks uniqueness if `customUrl` changes.',
                operationId: 'updateLink',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'MongoDB ObjectId of the link.',
                        schema: { type: 'string', example: '67f1a2b3c4d5e6f7a8b9c0e2' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    title: { type: 'string', example: 'Updated Event Link' },
                                    originalUrl: { type: 'string', format: 'uri', example: 'https://bncc.net/events' },
                                    customUrl: { type: 'string', example: 'bncc-events' },
                                    code: { type: 'string', nullable: true, example: null },
                                    expirationDate: { type: 'string', nullable: true, example: null },
                                    qr: { $ref: '#/components/schemas/QRSettings' },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Link updated.',
                        content: {
                            'application/json': {
                                example: {
                                    message: 'Link updated successfully',
                                    link: {
                                        _id: '67f1a2b3c4d5e6f7a8b9c0e2',
                                        userId: 42,
                                        title: 'Updated Event Link',
                                        originalUrl: 'https://bncc.net/events',
                                        customUrl: 'bncc-events',
                                        shortenLink: 'https://bncc.in/bncc-events',
                                        code: null,
                                        expirationDate: null,
                                        qr: { enabled: true, qrColor: '#0054A5', showLogo: false },
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Invalid input or new customUrl is already taken by another link.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Custom link is already in use' },
                            },
                        },
                    },
                    '401': {
                        description: 'Missing or invalid Bearer token.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Unauthorized' },
                            },
                        },
                    },
                    '404': {
                        description: 'Link does not exist or belongs to another user.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Link not found' },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Server error' },
                            },
                        },
                    },
                },
            },
        },
        '/api/qrs': {
            post: {
                tags: ['QR Codes'],
                summary: 'Generate a standalone QR code record',
                description: 'Saves a standalone QR code configuration. Works with or without a Bearer token.',
                operationId: 'createQRCode',
                security: [{ bearerAuth: [] }, {}],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                required: ['originalUrl'],
                                properties: {
                                    title: { type: 'string', example: 'Event Check-in QR' },
                                    originalUrl: { type: 'string', format: 'uri', example: 'https://bncc.net' },
                                    qrColor: { type: 'string', default: '#000000', example: '#0054A5' },
                                    showLogo: { type: 'boolean', example: true },
                                },
                            },
                            examples: {
                                validQR: {
                                    summary: 'Valid QR code payload',
                                    value: {
                                        title: 'Event Check-in QR',
                                        originalUrl: 'https://bncc.net',
                                        qrColor: '#0054A5',
                                        showLogo: true,
                                    },
                                },
                                missingOriginalUrl: {
                                    summary: 'Missing originalUrl (triggers 400)',
                                    value: {
                                        title: 'Broken QR',
                                        qrColor: '#0054A5',
                                    },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '201': {
                        description: 'QR code generated.',
                        content: {
                            'application/json': {
                                example: {
                                    message: 'QR generated successfully',
                                    qr: {
                                        _id: '67f1a2b3c4d5e6f7a8b9c0f3',
                                        userId: 42,
                                        title: 'Event Check-in QR',
                                        originalUrl: 'https://bncc.net',
                                        qrColor: '#0054A5',
                                        showLogo: true,
                                        createdAt: '2026-04-01T08:00:00.000Z',
                                        updatedAt: '2026-04-01T08:00:00.000Z',
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Missing or invalid `originalUrl`.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                examples: {
                                    missingUrl: {
                                        summary: 'Missing originalUrl',
                                        value: { message: 'Original URL is required' },
                                    },
                                    invalidScheme: {
                                        summary: 'Non-HTTP/HTTPS scheme rejected',
                                        value: { message: 'Only http and https URLs are allowed' },
                                    },
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: { message: 'Server error' },
                            },
                        },
                    },
                },
            },
            get: {
                tags: ['QR Codes'],
                summary: 'List all QR codes owned by the authenticated user',
                description: 'Returns all standalone QR records belonging to the authenticated user, sorted newest first.',
                operationId: 'listUserQRCodes',
                security: [{ bearerAuth: [] }],
                responses: {
                    '200': {
                        description: 'Array of QR code records.',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'array',
                                    items: { $ref: '#/components/schemas/QRCode' },
                                },
                                example: [
                                    {
                                        _id: '67f1a2b3c4d5e6f7a8b9c0f3',
                                        userId: 42,
                                        title: 'Event Check-in QR',
                                        originalUrl: 'https://bncc.net',
                                        qrColor: '#0054A5',
                                        showLogo: true,
                                        createdAt: '2026-04-01T08:00:00.000Z',
                                        updatedAt: '2026-04-01T08:00:00.000Z',
                                    },
                                ],
                            },
                        },
                    },
                    '401': {
                        description: 'Missing or invalid Bearer token.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Unauthorized' },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/MessageResponse' },
                                example: { message: 'Server error' },
                            },
                        },
                    },
                },
            },
        },
        '/api/qrs/{id}': {
            put: {
                tags: ['QR Codes'],
                summary: 'Update a QR code record',
                description: 'Updates title, target URL, color, or logo visibility on a QR code owned by the authenticated user.',
                operationId: 'updateQRCode',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'MongoDB ObjectId of the QR record.',
                        schema: { type: 'string', example: '67f1a2b3c4d5e6f7a8b9c0f3' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: {
                                type: 'object',
                                properties: {
                                    title: { type: 'string', example: 'Updated QR Title' },
                                    originalUrl: { type: 'string', format: 'uri', example: 'https://bncc.net/about' },
                                    qrColor: { type: 'string', example: '#000000' },
                                    showLogo: { type: 'boolean', example: false },
                                },
                            },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'QR code updated.',
                        content: {
                            'application/json': {
                                example: {
                                    message: 'QR updated successfully',
                                    qr: {
                                        _id: '67f1a2b3c4d5e6f7a8b9c0f3',
                                        userId: 42,
                                        title: 'Updated QR Title',
                                        originalUrl: 'https://bncc.net/about',
                                        qrColor: '#000000',
                                        showLogo: false,
                                    },
                                },
                            },
                        },
                    },
                    '400': {
                        description: 'Invalid `originalUrl` provided.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Invalid URL format' },
                            },
                        },
                    },
                    '401': {
                        description: 'Missing or invalid Bearer token.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Unauthorized' },
                            },
                        },
                    },
                    '404': {
                        description: 'QR record not found or belongs to another user.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'QR not found' },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Server error' },
                            },
                        },
                    },
                },
            },
        },
        '/api/redirect/{customUrl}': {
            get: {
                tags: ['Redirect'],
                summary: 'Resolve a shortened URL',
                description: 'Looks up `customUrl`, validates expiration and optional passcode, enforces a 5-attempt / 3-hour rate limit per client on protected links, tracks analytics asynchronously, and returns the destination URL.',
                operationId: 'resolveShortlink',
                parameters: [
                    {
                        name: 'customUrl',
                        in: 'path',
                        required: true,
                        description: 'Custom shortlink slug.',
                        schema: { type: 'string', example: 'technoscape2026' },
                    },
                    {
                        name: 'code',
                        in: 'query',
                        required: false,
                        description: 'Passcode required only if the link is code-protected.',
                        schema: { type: 'string', example: 'BNCC26' },
                    },
                ],
                responses: {
                    '200': {
                        description: 'Link resolved and ready for redirect.',
                        content: {
                            'application/json': {
                                example: {
                                    redirect: true,
                                    originalUrl: 'https://bncc.net/technoscape',
                                    title: 'BNCC TechnoScape Registration',
                                },
                            },
                        },
                    },
                    '401': {
                        description: 'Link is protected by a passcode and the code is missing or wrong.',
                        content: {
                            'application/json': {
                                examples: {
                                    codeRequired: {
                                        summary: 'Passcode omitted',
                                        value: {
                                            message: 'Code required',
                                            requiresCode: true,
                                            attempts: 0,
                                            title: 'BNCC TechnoScape Registration',
                                            shortenLink: 'https://bncc.in/technoscape2026',
                                        },
                                    },
                                    incorrectCode: {
                                        summary: 'Wrong passcode submitted',
                                        value: {
                                            message: 'Incorrect code',
                                            requiresCode: true,
                                            attempts: 2,
                                            attemptsLeft: 3,
                                            title: 'BNCC TechnoScape Registration',
                                            shortenLink: 'https://bncc.in/technoscape2026',
                                        },
                                    },
                                },
                            },
                        },
                    },
                    '404': {
                        description: 'Shortlink slug does not exist.',
                        content: {
                            'application/json': {
                                example: {
                                    message: 'Link not found',
                                    redirect: false,
                                },
                            },
                        },
                    },
                    '410': {
                        description: 'Shortlink has passed its expiration date.',
                        content: {
                            'application/json': {
                                example: {
                                    message: 'Link has expired',
                                    redirect: false,
                                },
                            },
                        },
                    },
                    '429': {
                        description: 'Client exceeded 5 failed passcode attempts and is blocked for 3 hours.',
                        content: {
                            'application/json': {
                                example: {
                                    message: 'Too many incorrect attempts. Access blocked for 3 hours.',
                                    blocked: true,
                                    blockedUntil: 1775058000000,
                                    attempts: 5,
                                    requiresCode: true,
                                    title: 'BNCC TechnoScape Registration',
                                    shortenLink: 'https://bncc.in/technoscape2026',
                                },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error while resolving the link.',
                        content: {
                            'application/json': {
                                example: {
                                    message: 'Server error',
                                    redirect: false,
                                },
                            },
                        },
                    },
                },
            },
        },
        '/api/analytics/{linkId}': {
            get: {
                tags: ['Analytics'],
                summary: 'Get analytics for a single link',
                description: 'Verifies that the authenticated user owns `linkId` and returns total clicks, unique users, and breakdowns by date, country, city, and referrer.',
                operationId: 'getLinkAnalytics',
                security: [{ bearerAuth: [] }],
                parameters: [
                    {
                        name: 'linkId',
                        in: 'path',
                        required: true,
                        description: 'MongoDB ObjectId of the link.',
                        schema: { type: 'string', example: '67f1a2b3c4d5e6f7a8b9c0e2' },
                    },
                ],
                responses: {
                    '200': {
                        description: 'Analytics payload for the link.',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        analytics: { $ref: '#/components/schemas/AnalyticsData' },
                                    },
                                },
                                example: {
                                    analytics: {
                                        linkId: '67f1a2b3c4d5e6f7a8b9c0e2',
                                        totalClicks: 120,
                                        uniqueUsers: 85,
                                        byDate: { '2026-04-01': { clicks: 40, uniqueUsers: 32 } },
                                        byCountry: { Indonesia: { clicks: 110, uniqueUsers: 79 } },
                                        byCity: { Jakarta: { clicks: 95, uniqueUsers: 68 } },
                                        byReferrer: { 'instagram.com': { clicks: 60, uniqueUsers: 45 } },
                                    },
                                },
                            },
                        },
                    },
                    '401': {
                        description: 'Missing or invalid Bearer token.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Unauthorized' },
                            },
                        },
                    },
                    '404': {
                        description: 'Link does not exist or is not owned by the authenticated user.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Link not found or unauthorized' },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Server error' },
                            },
                        },
                    },
                },
            },
        },
        '/api/analytics/summary/all': {
            get: {
                tags: ['Analytics'],
                summary: 'Get aggregated analytics summary across all user links',
                description: 'Aggregates total clicks, unique users, total links, and links with at least one click for the authenticated user.',
                operationId: 'getAnalyticsSummary',
                security: [{ bearerAuth: [] }],
                responses: {
                    '200': {
                        description: 'Aggregated summary metrics.',
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    properties: {
                                        summary: { $ref: '#/components/schemas/AnalyticsSummary' },
                                    },
                                },
                                example: {
                                    summary: {
                                        totalClicks: 540,
                                        totalUniqueUsers: 312,
                                        totalLinks: 14,
                                        linksWithClicks: 11,
                                    },
                                },
                            },
                        },
                    },
                    '401': {
                        description: 'Missing or invalid Bearer token.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Unauthorized' },
                            },
                        },
                    },
                    '500': {
                        description: 'Server error.',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                                example: { message: 'Server error' },
                            },
                        },
                    },
                },
            },
        },
    },
}
