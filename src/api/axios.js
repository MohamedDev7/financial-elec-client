import axios from "axios";

export const serverApi = axios.create({
	baseURL: "http://localhost:8090/api/v1/",
	// baseURL: "http://192.168.1.200:8090/api/v1/",
});
export const SMSApi = axios.create({
	baseURL: "https://sms.codleap.com/api/v1/",
});
// Request interceptor to add Authorization header from localStorage token
serverApi.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem("token");
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		const year = localStorage.getItem("year");
		config.headers["X-Year"] = year ? year : null;
		return config;
	},
	(error) => Promise.reject(error)
);

SMSApi.interceptors.request.use(
	(config) => {
		const token = localStorage.getItem("SMStoken");
		if (token) {
			config.headers.SMSAuthorization = `Bearer ${token}`;
		}
		return config;
	},
	(error) => Promise.reject(error)
);
