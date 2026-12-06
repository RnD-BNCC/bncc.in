export type ValidationResult<T> =
    | { valid: true; data: T }
    | { valid: false; message: string }

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CUSTOM_URL_REGEX = /^[a-zA-Z0-9._~-]+$/
const CONTROL_OR_SPACE_REGEX = /[\x00-\x20\x7f]/
const NON_HTTP_SCHEME_REGEX = /^[a-zA-Z][a-zA-Z0-9+.-]*:(?!\/\/|\d)/

export const RESERVED_SLUGS = new Set([
    'login',
    'register',
    'dashboard',
    'forgot-password',
    'reset-password',
    'privacy-policy',
    'terms-of-service',
    'api',
    'auth',
    'api-docs',
    'api-docs.json',
    'health',
])

export const validateOriginUrl = (raw: unknown): ValidationResult<string> => {
    if (typeof raw !== 'string' || !raw.trim()) {
        return { valid: false, message: 'Original URL is required' }
    }

    const trimmed = raw.trim()
    if (CONTROL_OR_SPACE_REGEX.test(trimmed)) {
        return { valid: false, message: 'Invalid URL format' }
    }
    if (NON_HTTP_SCHEME_REGEX.test(trimmed)) {
        return { valid: false, message: 'Only http and https URLs are allowed' }
    }

    const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)
        ? trimmed
        : `https://${trimmed}`

    try {
        const parsed = new URL(candidate)
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return { valid: false, message: 'Only http and https URLs are allowed' }
        }
        if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
            return { valid: false, message: 'Invalid URL hostname' }
        }
        return { valid: true, data: trimmed }
    } catch {
        return { valid: false, message: 'Invalid URL format' }
    }
}

export const validateCustomUrl = (raw: unknown): ValidationResult<string> => {
    if (typeof raw !== 'string' || !raw.trim()) {
        return { valid: false, message: 'Custom link is required' }
    }

    const slug = raw.trim()
    if (slug.length < 4) {
        return { valid: false, message: 'Custom link must be at least 4 characters' }
    }
    if (slug.length > 50) {
        return { valid: false, message: 'Custom link must be at most 50 characters' }
    }
    if (!CUSTOM_URL_REGEX.test(slug)) {
        return { valid: false, message: 'Custom link contains invalid characters' }
    }
    if (RESERVED_SLUGS.has(slug.toLowerCase())) {
        return { valid: false, message: 'This custom link is reserved' }
    }

    return { valid: true, data: slug }
}

export const validateEmail = (raw: unknown, requiredMessage = 'Email is required'): ValidationResult<string> => {
    if (typeof raw !== 'string' || !raw.trim()) {
        return { valid: false, message: requiredMessage }
    }

    const trimmed = raw.trim()
    if (!EMAIL_REGEX.test(trimmed)) {
        return { valid: false, message: 'Invalid email address' }
    }

    return { valid: true, data: trimmed.toLowerCase() }
}

export const validatePassword = (raw: unknown, minLength = 6): ValidationResult<string> => {
    if (typeof raw !== 'string' || !raw) {
        return { valid: false, message: 'Password is required' }
    }
    if (raw.length < minLength) {
        return { valid: false, message: `Password must be at least ${minLength} characters` }
    }

    return { valid: true, data: raw }
}

export const validateFullName = (raw: unknown): ValidationResult<string> => {
    if (typeof raw !== 'string' || !raw.trim()) {
        return { valid: false, message: 'Full name is required' }
    }

    const trimmed = raw.trim()
    if (trimmed.length > 50) {
        return { valid: false, message: 'Full name must be at most 50 characters' }
    }

    return { valid: true, data: trimmed }
}

export const resolveOptionalTitle = async (
    rawTitle: unknown,
    userId: number | string | null,
    generateDefault: () => Promise<string>
): Promise<string | null> => {
    if (!userId) return null
    if (typeof rawTitle === 'string' && rawTitle.trim() !== '') {
        return rawTitle.trim()
    }
    return generateDefault()
}
