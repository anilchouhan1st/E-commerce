export class ApiError extends Error {
  constructor(message, status = 500, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function apiRequest(url, options = {}) {
  const { headers = {}, body, ...rest } = options;
  const finalHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  let finalBody = body;
  if (body && typeof body === 'object' && !(body instanceof FormData) && !(body instanceof URLSearchParams)) {
    finalHeaders['Content-Type'] = 'application/json';
    finalBody = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: finalHeaders,
      body: finalBody,
      credentials: 'include',
    });
  } catch {
    throw new ApiError(
      'Unable to reach the EasyMart server. Please ensure the backend service is running.',
      0
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text().catch(() => '');

  if (!response.ok) {
    const message =
      (data && typeof data === 'object' && data.message) ||
      `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  return data;
}
