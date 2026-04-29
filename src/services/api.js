import axios from 'axios';
import {API_BASE_URL} from '../utils/config';
import {
  addDemoActivity,
  addDemoMessage,
  getDemoActivities,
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
  const token = getTokenRef();
  if (isDemoToken(token)) {
    return Promise.resolve(getDemoActivities({kidId, page, perPage}));
  }

  return unwrap(
    apiClient.get('/activities', {
      params: {kid_id: kidId, page, per_page: perPage},
    }),
  );
};

export const createActivity = payload =>
  isDemoToken(getTokenRef())
    ? Promise.resolve(addDemoActivity(payload))
    : unwrap(apiClient.post('/activities', payload));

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
  isDemoToken(getTokenRef())
    ? Promise.resolve({
        upload_url: 'https://demo-upload.local/signed-put',
        file_url: `https://demo-upload.local/files/${Date.now()}-${payload.file_name}`,
      })
    : unwrap(apiClient.post('/uploads/presign', {
        filename: payload.file_name || payload.filename,
        mime_type: payload.mime_type || payload.type,
        center_id: payload.center_id,
      }));

export const uploadToSignedUrl = async ({uploadUrl, file, onUploadProgress}) => {
  if (isDemoToken(getTokenRef())) {
    if (onUploadProgress) {
      onUploadProgress({loaded: 50, total: 100});
      onUploadProgress({loaded: 100, total: 100});
    }
    return Promise.resolve({status: 200, data: null, uploadUrl, file});
  }

  const response = await fetch(file.uri);
  const blob = await response.blob();

  return axios.put(uploadUrl, blob, {
    headers: {
      'Content-Type': file.type,
    },
    onUploadProgress,
  });
};

export default apiClient;
