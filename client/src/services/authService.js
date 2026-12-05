import { ApiError } from './apiClient';

const BRIDGE_HEADERS = {
  'x-easymart-bridge': '1',
};

function parseHtmlDoc(html) {
  const parser = new DOMParser();
  return parser.parseFromString(html, 'text/html');
}

function extractCsrfFromDoc(doc) {
  const input = doc.querySelector('input[name="_csrf"]');
  return input ? input.getAttribute('value') || '' : '';
}

function extractToastFromDoc(doc) {
  const toastEl = doc.querySelector('.custom-toast');
  if (toastEl) {
    const type = toastEl.getAttribute('data-toast-type') || '';
    const title = toastEl.getAttribute('data-toast-title') || '';
    const message = toastEl.getAttribute('data-toast-message') || '';
    if (message || title) {
      return { type, title, message };
    }
  }

  const statusBox = doc.querySelector('.card-design .form-box');
  if (statusBox) {
    const idAttr = statusBox.getAttribute('id') || '';
    const type = idAttr.replace('-form', '') || 'info';
    const title = statusBox.querySelector('h1')?.textContent?.trim() || '';
    const message = statusBox.querySelector('p')?.textContent?.trim() || '';
    if (message || title) {
      return { type, title, message };
    }
  }

  return null;
}

function extractDashboardUserFromDoc(doc) {
  const rows = Array.from(doc.querySelectorAll('.info-row'));
  let name = '';
  let email = '';
  let memberSince = '';
  let isVerified = false;

  for (const row of rows) {
    const label = row.querySelector('.info-label')?.textContent?.toLowerCase() || '';
    const valueEl = row.querySelector('.info-value');
    const value = valueEl?.textContent?.trim() || '';

    if (label.includes('name')) name = value;
    else if (label.includes('email')) email = value;
    else if (label.includes('member since')) memberSince = value;
    else if (label.includes('verification')) {
      isVerified = value.toLowerCase().includes('verified');
    }
  }

  if (!email && !name) {
    const welcomeText = doc.querySelector('.hero-copy h1')?.textContent || '';
    const match = /Welcome back,\s*(.+?)\s*(?:👋|$)/i.exec(welcomeText);
    if (match) name = match[1].trim();
  }

  if (!email && !name) return null;

  return {
    name,
    email,
    memberSince,
    is_verified: isVerified,
  };
}

async function fetchBridgePage(path) {
  let response;
  try {
    response = await fetch(path, {
      method: 'GET',
      headers: BRIDGE_HEADERS,
      credentials: 'include',
    });
  } catch {
    throw new ApiError('Unable to reach authentication server.', 0);
  }
  const html = await response.text();
  return { response, doc: parseHtmlDoc(html) };
}

async function verifyServerRole() {
  try {
    const res = await fetch('/order/admin/all?page=1&limit=1', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      credentials: 'include',
    });
    if (res.ok) return 'admin';
    return 'user';
  } catch {
    return 'user';
  }
}

export async function getSession() {
  const { response, doc } = await fetchBridgePage('/dashboard');
  const csrfToken = extractCsrfFromDoc(doc);

  if (response.url.includes('/login') || !response.ok) {
    return { user: null, csrfToken };
  }

  const parsedUser = extractDashboardUserFromDoc(doc);
  if (!parsedUser) {
    return { user: null, csrfToken };
  }

  const role = await verifyServerRole();
  return {
    user: {
      ...parsedUser,
      role,
    },
    csrfToken,
  };
}

export async function login({ email, password, rememberMe = false }) {
  const { doc: loginDoc } = await fetchBridgePage('/login');
  const csrfToken = extractCsrfFromDoc(loginDoc);

  const formData = new URLSearchParams();
  formData.set('_csrf', csrfToken);
  formData.set('email', email.trim());
  formData.set('password', password);
  if (rememberMe) formData.set('rememberMe', 'on');

  let response;
  try {
    response = await fetch('/auth/login', {
      method: 'POST',
      headers: {
        ...BRIDGE_HEADERS,
        'Content-Type': 'application/x-www-form-urlencoded',
        'x-csrf-token': csrfToken,
      },
      credentials: 'include',
      body: formData.toString(),
    });
  } catch {
    throw new ApiError('Network error while signing in.', 0);
  }

  const html = await response.text();
  const doc = parseHtmlDoc(html);

  if (response.url.includes('/dashboard')) {
    const parsedUser = extractDashboardUserFromDoc(doc);
    const role = await verifyServerRole();
    return {
      user: { ...(parsedUser || { email }), role },
      csrfToken: extractCsrfFromDoc(doc),
    };
  }

  const toast = extractToastFromDoc(doc);
  throw new ApiError(
    toast?.message || 'Invalid email or password.',
    response.status === 200 ? 401 : response.status,
    toast
  );
}

export async function register({ name, email, password, Confirm_password }) {
  const { doc: registerDoc } = await fetchBridgePage('/register');
  const csrfToken = extractCsrfFromDoc(registerDoc);

  const formData = new URLSearchParams();
  formData.set('_csrf', csrfToken);
  formData.set('name', name.trim());
  formData.set('email', email.trim());
  formData.set('password', password);
  formData.set('Confirm_password', Confirm_password);

  let response;
  try {
    response = await fetch('/auth/register', {
      method: 'POST',
      headers: {
        ...BRIDGE_HEADERS,
        'Content-Type': 'application/x-www-form-urlencoded',
        'x-csrf-token': csrfToken,
      },
      credentials: 'include',
      body: formData.toString(),
    });
  } catch {
    throw new ApiError('Network error during registration.', 0);
  }

  const html = await response.text();
  const doc = parseHtmlDoc(html);
  const toast = extractToastFromDoc(doc);

  if (toast?.type === 'info' || toast?.type === 'success') {
    return {
      success: true,
      message: toast.message || 'Verification email sent. Please verify your email before logging in.',
    };
  }

  throw new ApiError(
    toast?.message || 'Unable to complete registration. Please check your input.',
    response.status >= 400 ? response.status : 400,
    toast
  );
}

export async function forgotPassword({ email }) {
  const { doc: forgotDoc } = await fetchBridgePage('/forgot-password');
  const csrfToken = extractCsrfFromDoc(forgotDoc);

  const formData = new URLSearchParams();
  formData.set('_csrf', csrfToken);
  formData.set('email', email.trim());

  let response;
  try {
    response = await fetch('/auth/forgot-password', {
      method: 'POST',
      headers: {
        ...BRIDGE_HEADERS,
        'Content-Type': 'application/x-www-form-urlencoded',
        'x-csrf-token': csrfToken,
      },
      credentials: 'include',
      body: formData.toString(),
    });
  } catch {
    throw new ApiError('Network error while requesting password reset.', 0);
  }

  const html = await response.text();
  const doc = parseHtmlDoc(html);
  const toast = extractToastFromDoc(doc);

  if (!response.ok && toast?.type === 'error') {
    throw new ApiError(toast.message || 'Could not process request.', response.status);
  }

  return {
    success: true,
    message:
      toast?.message ||
      'If an account matches this email address, password reset instructions have been sent.',
  };
}

export async function changePassword({ currentPassword, password, confirmPassword }) {
  const { response: pageRes, doc: cpDoc } = await fetchBridgePage('/auth/change-password');
  if (pageRes.url.includes('/login')) {
    throw new ApiError('Your session has expired. Please log in again.', 401);
  }

  const csrfToken = extractCsrfFromDoc(cpDoc);
  const formData = new URLSearchParams();
  formData.set('_csrf', csrfToken);
  formData.set('currentPassword', currentPassword);
  formData.set('password', password);
  formData.set('confirmPassword', confirmPassword);

  let response;
  try {
    response = await fetch('/auth/change-password', {
      method: 'POST',
      headers: {
        ...BRIDGE_HEADERS,
        'Content-Type': 'application/x-www-form-urlencoded',
        'x-csrf-token': csrfToken,
      },
      credentials: 'include',
      body: formData.toString(),
    });
  } catch {
    throw new ApiError('Network error while updating password.', 0);
  }

  const html = await response.text();
  const doc = parseHtmlDoc(html);

  if (response.url.includes('/dashboard')) {
    return {
      success: true,
      message: 'Password changed successfully!',
    };
  }

  const toast = extractToastFromDoc(doc);
  throw new ApiError(
    toast?.message || 'Unable to update password.',
    response.status >= 400 ? response.status : 400
  );
}

export async function logout() {
  const { response: dashRes, doc } = await fetchBridgePage('/dashboard');
  if (dashRes.url.includes('/login')) {
    return { success: true };
  }

  const csrfToken = extractCsrfFromDoc(doc);
  const formData = new URLSearchParams();
  formData.set('_csrf', csrfToken);

  await fetch('/logout', {
    method: 'POST',
    headers: {
      ...BRIDGE_HEADERS,
      'Content-Type': 'application/x-www-form-urlencoded',
      'x-csrf-token': csrfToken,
    },
    credentials: 'include',
    body: formData.toString(),
  });

  return { success: true };
}
