import { GenerateError } from '../services/address/errors.js'
import { HttpError } from '../services/httpClient.js'
import { getApiSecurityHeaders, getAssetSecurityHeaders, getHtmlSecurityHeaders } from './security.js'

export function htmlResponse (markup, status = 200, extraHeaders = {}) {
  return new Response(markup, {
    status,
    headers: {
      ...getHtmlSecurityHeaders(),
      'content-type': 'text/html;charset=UTF-8',
      ...extraHeaders
    }
  })
}

export function jsonResponse (payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...getApiSecurityHeaders(),
      'content-type': 'application/json;charset=UTF-8',
      ...extraHeaders
    }
  })
}

export function javascriptResponse (source, { immutable = false, headOnly = false } = {}) {
  return new Response(headOnly ? null : source, {
    headers: {
      ...getAssetSecurityHeaders(immutable),
      'content-type': 'application/javascript;charset=UTF-8'
    }
  })
}

export function cssResponse (source, { immutable = false, headOnly = false } = {}) {
  return new Response(headOnly ? null : source, {
    headers: {
      ...getAssetSecurityHeaders(immutable),
      'content-type': 'text/css;charset=UTF-8'
    }
  })
}

export function pageNotFound ({ headOnly = false } = {}) {
  return new Response(headOnly ? null : 'Not Found', {
    status: 404,
    headers: {
      ...getHtmlSecurityHeaders(),
      'content-type': 'text/plain;charset=UTF-8'
    }
  })
}

export function pageMethodNotAllowed (allowed = ['GET', 'HEAD']) {
  return new Response('Method Not Allowed', {
    status: 405,
    headers: {
      ...getHtmlSecurityHeaders(),
      'content-type': 'text/plain;charset=UTF-8',
      Allow: allowed.join(', ')
    }
  })
}

export function methodNotAllowed (requestId, allowed) {
  return apiErrorResponse({
    requestId,
    status: 405,
    code: 'method_not_allowed',
    message: 'Method not allowed',
    details: {
      allowed
    }
  }, {
    Allow: allowed.join(', ')
  })
}

export function notFound (requestId) {
  return apiErrorResponse({
    requestId,
    status: 404,
    code: 'not_found',
    message: 'Route not found'
  })
}

export function badRequest (requestId, message, details) {
  return apiErrorResponse({
    requestId,
    status: 400,
    code: 'bad_request',
    message,
    details
  })
}

export function unauthorized (requestId, message = 'Missing or invalid Authorization header') {
  return apiErrorResponse({
    requestId,
    status: 401,
    code: 'unauthorized',
    message
  })
}

export function handleApiError (error, requestId) {
  if (error instanceof GenerateError) {
    const status = clampStatus(error.status)
    return apiErrorResponse({
      requestId,
      status,
      code: error.code,
      message: status >= 500 && error.code === 'unknown' ? 'Address generation failed' : error.message,
      details: sanitizeErrorDetails(error.details)
    })
  }

  if (error instanceof HttpError) {
    const status = clampStatus(error.status)
    return apiErrorResponse({
      requestId,
      status,
      code: error.code || 'upstream_error',
      message: safeHttpErrorMessage(error),
      details: sanitizeErrorDetails(error.details)
    })
  }

  return apiErrorResponse({
    requestId,
    status: 500,
    code: 'internal_error',
    message: 'Internal server error'
  })
}

function safeHttpErrorMessage (error) {
  if (error.code === 'timeout') {
    return 'Upstream service timed out'
  }
  if (error.code === 'queue_overflow') {
    return 'Service is temporarily busy. Please retry shortly.'
  }
  return 'Upstream service request failed'
}

function sanitizeErrorDetails (details) {
  if (!details || typeof details !== 'object' || Array.isArray(details)) {
    return undefined
  }

  const sanitized = {}
  for (const [key, value] of Object.entries(details)) {
    if (key === 'body' || key === 'bodyPreview' || key === 'stack' || key === 'cause') {
      continue
    }
    sanitized[key] = value
  }

  return Object.keys(sanitized).length > 0 ? sanitized : undefined
}

export async function readJsonBody (request) {
  try {
    return await request.json()
  } catch {
    return {}
  }
}

export function readBearerToken (request) {
  const header = request.headers.get('authorization') || request.headers.get('Authorization') || ''
  const match = header.match(/^Bearer\s+(.+)$/i)
  return match ? match[1].trim() : ''
}

function apiErrorResponse ({ requestId, status, code, message, details }, extraHeaders = {}) {
  return jsonResponse({
    requestId,
    error: {
      code,
      message,
      ...(details ? { details } : {})
    }
  }, status, extraHeaders)
}

function clampStatus (status) {
  const value = Number(status) || 500
  if (value < 400 || value > 599) {
    return 502
  }

  return value
}
