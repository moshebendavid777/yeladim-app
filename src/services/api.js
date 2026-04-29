import axios from 'axios';
import {API_BASE_URL} from '../utils/config';
import {
  addDemoMessage,
  getDemoKids,
  getDemoCenters,
  getDemoMessages,
  getDemoSettings,
  getDemoSession,
  isDemoLogin,
  isDemoToken,
} from '../utils/demoData';

let getTokenRef = () => null;
let getCenterIdRef = () => null;
let onUnauthorizedRef = () => {};

export const bindApiSession = ({getToken, getCenterId, onUnauthorized}) => {
  getTokenRef = getToken;
  getCenterIdRef = getCenterId || (() => null);
  onUnauthorizedRef = onUnauthorized;
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

apiClient.interceptors.request.use(config => {
  const token = getTokenRef();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const centerId = getCenterIdRef();
  if (centerId) {
    config.headers['X-Yeladim-Center-ID'] = String(centerId);
  }
  return config;
});

apiClient.interceptors.response.use(
  response => response,
  error => {
    const status = error?.response?.status;
    if (status === 401) {
      onUnauthorizedRef();
    }
    return Promise.reject(error);
  },
);

const extractErrorMessage = error =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  'Something went wrong.';

const unwrap = async request => {
  try {
    const response = await request;
    return response.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error));
  }
};

export const login = credentials =>
  isDemoLogin(credentials)
    ? Promise.resolve(getDemoSession(credentials))
    : unwrap(apiClient.post('/auth/login', credentials));

export const signupWithCode = payload =>
  unwrap(apiClient.post('/auth/signup', {
    code: payload.invite_code,
    full_name: payload.full_name,
    email: payload.email,
    password: payload.password,
  }));

export const getKids = () => {
  const token = getTokenRef();
  if (isDemoToken(token)) {
    return Promise.resolve(getDemoKids(token));
  }

  return unwrap(apiClient.get('/kids'));
};

export const getCenters = () => {
  const token = getTokenRef();
  if (isDemoToken(token)) {
    return Promise.resolve({centers: getDemoCenters(token)});
  }

  return unwrap(apiClient.get('/centers'));
};

export const createCenter = payload =>
  isDemoToken(getTokenRef())
    ? Promise.resolve({center: {...payload, id: Date.now(), public_id: 'CTR-DEMO'}})
    : unwrap(apiClient.post('/centers', payload));

export const updateCenter = (centerId, payload) =>
  isDemoToken(getTokenRef())
    ? Promise.resolve({center: {...payload, id: centerId}})
    : unwrap(apiClient.patch(`/center/${centerId}`, payload));

export const getAppSettings = () => {
  const token = getTokenRef();
  if (isDemoToken(token)) {
    return Promise.resolve(getDemoSettings());
  }

  return unwrap(apiClient.get('/settings'));
};

export const getActivities = ({kidId, page = 1, perPage = 15}) => {
  return unwrap(
    apiClient.get('/activities', {
      params: {kid_id: kidId, page, per_page: perPage},
    }),
  );
};

export const createActivity = payload =>
  unwrap(apiClient.post('/activities', payload));

export const getMessages = kidId => {
  const token = getTokenRef();
  if (isDemoToken(token)) {
    return Promise.resolve({messages: getDemoMessages(kidId)});
  }

  return unwrap(
    apiClient.get('/messages', {
      params: {kid_id: kidId},
    }),
  );
};

export const sendMessage = payload =>
  isDemoToken(getTokenRef())
    ? Promise.resolve({
        message: addDemoMessage({
          ...payload,
          sender_id:
            getTokenRef() === 'demo-parent-token'
              ? 1
              : getTokenRef() === 'demo-teacher-token'
                ? 2
                : 3,
        }),
      })
    : unwrap(apiClient.post('/messages', {
        conversation_id: payload.conversation_id || `kid-${payload.kid_id || 'general'}`,
        center_id: payload.center_id,
        message: payload.body || payload.message || payload.text,
      }));

export const getUploadUrl = payload =>
  unwrap(apiClient.post('/uploads/presign', {
    filename: payload.file_name || payload.filename,
    mime_type: payload.mime_type || payload.type,
    center_id: payload.center_id,
  }));

export const uploadToSignedUrl = async ({uploadUrl, headers = {}, file, onUploadProgress}) => {
  const response = await fetch(file.uri);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    // React Native provides XMLHttpRequest globally and handles binary blobs
    // more reliably than Axios for direct signed-url uploads.
    // eslint-disable-next-line no-undef
    const request = new XMLHttpRequest();
    request.open('PUT', uploadUrl);
    Object.entries({
      ...headers,
      'Content-Type': file.type || blob.type || 'application/octet-stream',
    }).forEach(([key, value]) => {
      if (value) {
        request.setRequestHeader(key, value);
      }
    });
    request.upload.onprogress = event => {
      if (onUploadProgress && event.lengthComputable) {
        onUploadProgress({loaded: event.loaded, total: event.total});
      }
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        resolve({status: request.status, data: request.responseText});
        return;
      }
      reject(new Error(`Upload failed with status ${request.status}`));
    };
    request.onerror = () => reject(new Error('Upload failed. Check your connection and media storage settings.'));
    request.ontimeout = () => reject(new Error('Upload timed out. Try again.'));
    request.timeout = 60000;
    request.send(blob);
  });
};

export default apiClient;
