import { useContext } from "react";

import Navbar from "./components/navbar/Navbar";

import LoginPage from "./pages/login/LoginPage";

import PropTypes from "prop-types";
import {
	createHashRouter,
	RouterProvider,
	Outlet,
	Navigate,
} from "react-router-dom";
import { AuthContext } from "./store/auth-context";
import DuesListsPage from "./pages/dues/DuesListsPage";
import Search from "./pages/dues/Search";
import BeneficiariesPage from "./pages/beneficiaries/BeneficiariesPage";
import BeneficiaryFormPage from "./pages/beneficiaries/BeneficiaryFormPage";

import HomePage from "./pages/home/HomePage";
import ReceivesPage from "./pages/receive/ReceivesPage";
import ReceiveFormPage from "./pages/receive/ReceiveFormPage";
import ReceiveTemplate from "./pages/templates/ReceiveTemplate";

import PayPage from "./pages/pay/PayPage";
import AddPayPage from "./pages/pay/AddPayPage";
import UsersPage from "./pages/users/UsersPage";
import UserFormPage from "./pages/users/UserFormPage";
import PaysListPage from "./pages/pay/PaysListPage";

import ReceiveReport from "./pages/reports/ReceiveReport";
import ReceiveReportTemplate from "./pages/templates/ReceiveReportTemplate";

import SelectYearPage from "./pages/selectYear/SelectYearPage";
// import HrDuesFormPage from "./pages/dues/HrDuesFormPage";
import DueTypesFormPage from "./pages/dueTypes/DueTypesFormPage";
import DueTypesPage from "./pages/dueTypes/DueTypesPage";
import FoodDuesFormPage from "./pages/dues/FoodDuesFormPage";
import FoodDuesEditFormPage from "./pages/dues/edit/FoodDuesEditFormPage";
import ExtraDuesEditFormPage from "./pages/dues/edit/ExtraDuesEditFormPage";
import ShiftBonusDuesEditFormPage from "./pages/dues/edit/ShiftBonusDuesEditFormPage";
import TravelAllowanceDuesEditFormPage from "./pages/dues/edit/TravelAllowanceDuesEditFormPage";
import PetrolAllowanceDuesEditFormPage from "./pages/dues/edit/PetrolAllowanceDuesEditFormPage";
import OtherDuesEditFormPage from "./pages/dues/edit/OtherDuesEditFormPage";
import ExtraDuesFormPage from "./pages/dues/ExtraDuesFormPage";
import TravelAllowanceDuesFormPage from "./pages/dues/TravelAllowanceDuesFormPage";
import PetrolAllowanceDuesFormPage from "./pages/dues/PetrolAllowanceDuesFormPage";
import ShiftBonusDuesFormPage from "./pages/dues/ShiftBonusDuesFormPage";
import ReportViewer from "./reports/ReportViewer";
import OtherDuesFormPage from "./pages/dues/OtherDuesFormPage";
import SMSDuesLists from "./pages/sms/SMSDuesLists";
import SMSLogs from "./pages/sms/SMSLogs";

function App() {
	const { currUser } = useContext(AuthContext);
	const ProtectedRoute = ({ children }) => {
		ProtectedRoute.propTypes = { children: PropTypes.any };
		if (!currUser) {
			return <Navigate to="/login" />;
		}
		return children;
	};
	const RedirectLogedinUser = ({ children }) => {
		RedirectLogedinUser.propTypes = { children: PropTypes.any };
		if (currUser) {
			return <Navigate to="/" />;
		}
		return children;
	};
	const Layout = () => {
		return (
			<div style={{ height: "100vh", overflow: "hidden" }}>
				<Navbar />
				<div
					style={{
						overflow: "hidden",
						height: "100%",
						// paddingBottom: "120px",
						display: "flex",
						justifyContent: "center",
						flexDirection: "column",
						alignItems: "center",
					}}
				>
					<Outlet />
				</div>
			</div>
		);
	};

	const router = createHashRouter([
		{
			path: "login",
			element: (
				<RedirectLogedinUser>
					<LoginPage />
				</RedirectLogedinUser>
			),
		},
		{
			path: "/",
			element: (
				<ProtectedRoute>
					<Layout />
				</ProtectedRoute>
			),
			children: [
				{
					path: "/",
					element: <Navigate to="/home" />,
				},
				{
					path: "duesLists",
					element: <Outlet />,
					children: [
						{
							path: "",
							element: <DuesListsPage />,
						},
						{
							path: "FoodDuesFormPage",
							element: <FoodDuesFormPage />,
						},
						{
							path: "FoodDuesFormPage/edit",
							element: <FoodDuesEditFormPage />,
						},

						{
							path: "ExtraDuesFormPage",
							element: <ExtraDuesFormPage />,
						},
						{
							path: "ExtraDuesFormPage/edit",
							element: <ExtraDuesEditFormPage />,
						},
						{
							path: "ShiftBonusDuesFormPage",
							element: <ShiftBonusDuesFormPage />,
						},
						{
							path: "ShiftBonusDuesFormPage/edit",
							element: <ShiftBonusDuesEditFormPage />,
						},
						{
							path: "TravelAllowanceDuesFormPage",
							element: <TravelAllowanceDuesFormPage />,
						},
						{
							path: "TravelAllowanceDuesFormPage/edit",
							element: <TravelAllowanceDuesEditFormPage />,
						},
						{
							path: "PetrolAllowanceDuesFormPage",
							element: <PetrolAllowanceDuesFormPage />,
						},
						{
							path: "PetrolAllowanceDuesFormPage/edit",
							element: <PetrolAllowanceDuesEditFormPage />,
						},
						{
							path: "otherDuesFormPage",
							element: <OtherDuesFormPage />,
						},
						{
							path: "otherDuesFormPage/edit",
							element: <OtherDuesEditFormPage />,
						},

						{
							path: "print",
							element: <ReportViewer />,
						},
					],
				},
				{
					path: "SMS",
					element: <Outlet />,
					children: [
						{
							path: "",
							element: <SMSDuesLists />,
						},
						{
							path: "log",
							element: <SMSLogs />,
						},
					],
				},
				{
					path: "search",
					element: <Search />,
				},
				{
					path: "home",
					element: <HomePage />,
				},
				{
					path: "receive",
					element: <Outlet />,
					children: [
						{
							path: "",
							element: <ReceivesPage />,
						},
						{
							path: "add",
							element: <ReceiveFormPage />,
						},

						{
							path: "print",
							element: <ReceiveTemplate />,
						},
					],
				},

				{
					path: "pay",
					element: <Outlet />,
					children: [
						{
							path: "",
							element: <PayPage />,
							children: [
								{ path: "paysList", element: <PaysListPage /> },
								{ path: "search", element: <Search /> },
							],
						},
						{
							path: "add",
							element: <AddPayPage />,
						},
						{
							path: "print",
							element: <ReportViewer />,
						},
					],
				},
				{
					path: "users",
					element: <Outlet />,
					children: [
						{
							path: "",
							element: <UsersPage />,
						},
						{
							path: "add",
							element: <UserFormPage />,
						},
						{
							path: "edit",
							element: <UserFormPage />,
						},
					],
				},
				{
					path: "beneficiaries",
					element: <Outlet />,
					children: [
						{
							path: "",
							element: <BeneficiariesPage />,
						},
						{
							path: "add",
							element: <BeneficiaryFormPage />,
						},
						{
							path: "edit",
							element: <BeneficiaryFormPage />,
						},
					],
				},
				{
					path: "dueTypes",
					element: <Outlet />,
					children: [
						{
							path: "",
							element: <DueTypesPage />,
						},
						{
							path: "add",
							element: <DueTypesFormPage />,
						},
						{
							path: "edit",
							element: <DueTypesFormPage />,
						},
					],
				},
				{
					path: "ReceiveReport",
					element: <Outlet />,
					children: [
						{
							path: "",
							element: <ReceiveReport />,
						},
						{
							path: "print",
							element: <ReceiveReportTemplate />,
						},
					],
				},
				{
					path: "year",
					element: <SelectYearPage />,
				},
			],
		},
	]);
	return <RouterProvider router={router} />;
}

export default App;
