import api from './api';


export const getMySurveys = async () => {
  const { data } = await api.get('/surveys');
  return data; // { success, count, surveys }
};


export const createSurvey = async (surveyData) => {
  const { data } = await api.post('/surveys', surveyData);
  return data; // { success, survey }
};


export const getSurveyById = async (id) => {
  const { data } = await api.get(`/surveys/${id}`);
  return data; // { success, survey }
};


export const deleteSurvey = async (id) => {
  const { data } = await api.delete(`/surveys/${id}`);
  return data; // { success, message }
};

export const getPublicSurveyById = async (id) => {
  const { data } = await api.get(`/surveys/public/${id}`);
  return data; // { success, survey }
};

export const submitSurveyResponse = async (id, answers) => {
  const { data } = await api.post(`/surveys/public/${id}/submit`, { answers });
  return data; // { success, message, response }
};