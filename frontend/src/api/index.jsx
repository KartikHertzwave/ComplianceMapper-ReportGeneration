import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000",
});

export const uploadFrameworkFolder = async (formData) => {
  const response = await API.post("/admin/add_framework", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response.data;
};

export const getAvailableFrameworks = async () => {
  const response = await API.get("/admin/available_frameworks");
  return response.data;
};

export const deleteFramework = async (frameworkName) => {
  const response = await API.delete("/admin/delete_framework", {
    data: { framework_name: frameworkName },
  });
  return response.data;
};

export const getFrameworkDetails = async (framework) => {
  const response = await API.get(`/users/get-framework-details/${framework}`);
  return response.data;
};

export const configureReport = async (companyName, startDate, endDate) => {
  const response = await API.get(`/users/configure-report/${encodeURIComponent(companyName)}`, {
    params: {
      startDate,
      endDate
    }
  });
  return response.data;
};

export const generatePreview = async (companyName, startDate, endDate, frameworkCode) => {
  const response = await API.post('/users/generate-preview', {
    companyName,
    startDate,
    endDate,
    frameworkCode
  });
  return response.data;
};

export default API;