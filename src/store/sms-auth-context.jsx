import { createContext, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { SMSApi } from "../api/axios";

export const SMSAuthContext = createContext({
	currUser: null,
	isConnecting: false,
	login: () => {},
	logout: () => {},
	setIsConnecting: () => {},
});

const SMSAuthContextProvider = ({ children }) => {
	SMSAuthContextProvider.propTypes = {
		children: PropTypes.node.isRequired,
	};
	const [token, setToken] = useState(() => localStorage.getItem("SMStoken"));
	const [currUser, setCurrUser] = useState(() =>
		JSON.parse(localStorage.getItem("SMSuser"))
	);
	const [isConnecting, setIsConnecting] = useState(false);

	// Sync token with localStorage and axios headers
	useEffect(() => {
		if (token) {
			localStorage.setItem("SMStoken", token);
			SMSApi.defaults.headers.common["Authorization"] = `Bearer ${token}`;
		} else {
			localStorage.removeItem("SMStoken");
			delete SMSApi.defaults.headers.common["Authorization"];
		}
	}, [token]);
	// Sync year with localStorage

	// Sync currUser with localStorage
	useEffect(() => {
		if (currUser) {
			localStorage.setItem("SMSuser", JSON.stringify(currUser));
		} else {
			localStorage.removeItem("SMSuser");
		}
	}, [currUser]);

	// Login function sets token, user and permissions
	const login = async (data) => {
		try {
			SMSApi.defaults.withCredentials = true;
			setIsConnecting(true);
			const res = await SMSApi.post("/auth/login", data, {
				withCredentials: true,
				headers: { crossDomain: true, "Content-Type": "application/json" },
			});
			setIsConnecting(false);
			setToken(res.data.token);
			setCurrUser(res.data.user);
		} catch (err) {
			setIsConnecting(false);
			throw err;
		}
	};

	// Logout clears all data and axios header
	const logout = () => {
		setToken(null);
		setCurrUser(null);
	};

	const setIsConnectingHandler = (isConnecting) => {
		setIsConnecting(isConnecting);
	};
	const value = {
		currUser,
		login,
		logout,
		isConnecting,
		setIsConnecting: setIsConnectingHandler,
	};

	return (
		<SMSAuthContext.Provider value={value}>{children}</SMSAuthContext.Provider>
	);
};

export default SMSAuthContextProvider;
