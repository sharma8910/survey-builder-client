// import api from './api';

// // POST /api/auth/register — starts the registration verification process
// export const registerUser = async ({ name, email, password }) => {
//   const { data } = await api.post('/auth/register', { name, email, password });
//   return data; // { success, message }
// };

// // POST /api/auth/verify-registration — completes the signup
// export const verifyRegistration = async ({ email, otp }) => {
//   const { data } = await api.post('/auth/verify-registration', { email, otp });
//   return data; // { success, token, user }
// };

// // POST /api/auth/login
// export const loginUser = async ({ email, password }) => {
//   const { data } = await api.post('/api/auth/login', { email, password });
//   return data; // { success, token, user }
// };

// // POST /api/auth/google
// export const loginGoogleUser = async ({ credential }) => {
//   const { data } = await api.post('/api/auth/google', { credential });
//   return data; // { success, token, user }
// };

// // GET /api/auth/me — used by dashboard to get the current user's name, etc.
// export const getMe = async () => {
//   const { data } = await api.get('/api/auth/me');
//   return data; // { success, user }
// };

export const registerUser = async ({ name, email, password }) => {
  const { data } = await api.post('/auth/register', { name, email, password });
  return data;
};

export const verifyRegistration = async ({ email, otp }) => {
  const { data } = await api.post('/auth/verify-registration', { email, otp });
  return data;
};

export const loginUser = async ({ email, password }) => {
  const { data } = await api.post('/auth/login', { email, password });  // dropped /api
  return data;
};

export const loginGoogleUser = async ({ credential }) => {
  const { data } = await api.post('/auth/google', { credential });  // dropped /api
  return data;
};

export const getMe = async () => {
  const { data } = await api.get('/auth/me');  // dropped /api
  return data;
};
