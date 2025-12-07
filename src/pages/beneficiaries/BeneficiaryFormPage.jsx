import Row from "../../UI/row/Row";
import { useLocation } from "react-router-dom";
import { useState } from "react";
import { useMutation, useQuery } from "react-query";
import {
	addBeneficiary,
	ediBeneficiary,
	getAllDeparments,
	getAllJobDegrees,
	getAllJobTitles,
	getAllJobTypes,
	getBeneficiary,
} from "../../api/serverApi";
import {
	Button,
	Card,
	CardHeader,
	CardBody,
	Input,
	Select,
	SelectItem,
	RadioGroup,
	Radio,
} from "@heroui/react";
import { X, Save } from "@mynaui/icons-react";
import { toast } from "react-toastify";
import TopBar from "../../components/TopBar/TopBar";
import useNavigateWithQuery from "@/hooks/useNavigateWithQuery";
const BeneficiaryFormPage = () => {
	//hooks
	const navigate = useNavigateWithQuery();
	const info = useLocation();
	//states
	const [name, setName] = useState("");
	const [jobTitle, setJobTitle] = useState("");
	const [jobType, setJobType] = useState("");
	const [jobDegree, setJobDegree] = useState("");
	const [department, setDepartment] = useState("");
	const [phoneNumber, setPhoneNumber] = useState("");
	const [type, setType] = useState("موظف");

	//queries
	useQuery({
		queryKey: ["Beneficiary", info.state?.id],
		queryFn: getBeneficiary,
		onSuccess: (res) => {
			setName(res.data.beneficiary.name);
			setJobTitle(`${res.data.beneficiary.job_title_id}`);
			setJobType(`${res.data.beneficiary.job_type_id}`);
			setJobDegree(`${res.data.beneficiary.job_degree_id}`);
			setPhoneNumber(res.data.beneficiary.phone_number);
			setDepartment(`${res.data.beneficiary.department_id}`);
			setType(res.data.beneficiary.type);
		},
		enabled: !!info.state,
	});
	const { data: jobTitles } = useQuery({
		queryKey: ["jobTtiles"],
		queryFn: getAllJobTitles,
		select: (res) => res.data.titles,
	});
	const { data: departments } = useQuery({
		queryKey: ["departments"],
		queryFn: getAllDeparments,
		select: (res) => {
			return res.data.departments;
		},
	});
	const { data: jobTypes } = useQuery({
		queryKey: ["jobTypes"],
		queryFn: getAllJobTypes,
		select: (res) => res.data.types,
	});
	const { data: jobDegrees } = useQuery({
		queryKey: ["jobDegrees"],
		queryFn: getAllJobDegrees,
		select: (res) => res.data.degrees,
	});
	const addMutation = useMutation({
		mutationFn: addBeneficiary,
		onSuccess: () => {
			toast.success("تم إضافة المستفيد بنجاح", {
				position: toast.POSITION.TOP_CENTER,
			});
			navigate("./..");
		},
		onError: (err) => {
			toast.error(err.response.data.message, {
				position: toast.POSITION.TOP_CENTER,
			});
		},
	});
	const editMutation = useMutation({
		mutationFn: ediBeneficiary,
		onSuccess: () => {
			toast.success("تم تعديل المستفيد بنجاح", {
				position: toast.POSITION.TOP_CENTER,
			});
			navigate("./..", {});
		},
		onError: (err) => {
			toast.error(err.response.data.message, {
				position: toast.POSITION.TOP_CENTER,
			});
		},
	});
	//functions
	const nameChangeHandler = (e) => {
		setName(e.target.value);
	};
	const phoneNumberChangeHandler = (e) => {
		setPhoneNumber(e.target.value);
	};

	return (
		<div className="w-full h-full overflow-auto">
			<form
				onSubmit={(e) => {
					e.preventDefault();

					{
						info.state
							? editMutation.mutate({
									id: info.state.id,
									name: name.replace(/\s+/g, " ").trim(),
									jobTitle,
									jobType,
									jobDegree,
									phoneNumber: phoneNumber ? phoneNumber : null,
									department,
									type,
							  })
							: addMutation.mutate({
									name: name.replace(/\s+/g, " ").trim(),
									jobTitle,
									jobType,
									jobDegree,
									phoneNumber: phoneNumber ? phoneNumber : null,
									department,
									type,
							  });
					}
				}}
			>
				<TopBar
					right={
						<>
							<Button
								color="warning"
								startContent={<X />}
								onClick={() => {
									navigate("./..");
								}}
							>
								الغاء
							</Button>
							<Button
								color="primary"
								startContent={<Save />}
								type="submit"
								disabled={addMutation.isLoading || editMutation.isLoading}
							>
								حفظ
							</Button>
						</>
					}
				/>
				<div className="w-full p-5 pb-16">
					<Card>
						<CardHeader className="bg-primary text-default-50 font-bold text-medium">
							بيانات المستفيد
						</CardHeader>
						<CardBody>
							<Row flex={[2, 1, 1]}>
								<Input
									label="اسم المستفيد"
									value={name}
									size="sm"
									onChange={nameChangeHandler}
									required
								/>

								<Input
									label="رقم الهاتف (967xxxxxxxxx+)"
									placeholder="967xxxxxxxxx"
									value={phoneNumber}
									className="text-right"
									dir="rtl"
									onChange={phoneNumberChangeHandler}
									size="sm"
								/>
								<RadioGroup
									label="نوع المستفيد"
									orientation="horizontal"
									value={type}
									onChange={(e) => {
										if (e.target.value === "اخرى") {
											setDepartment(1000);
										} else {
											setDepartment("");
										}

										setJobTitle("");
										setJobType("");
										setJobDegree("");
										setType(e.target.value);
									}}
									className="text-right"
								>
									<Radio value="موظف">موظف</Radio>
									<Radio value="اخرى">اخرى</Radio>
								</RadioGroup>
							</Row>
							{type === "موظف" && (
								<Row flex={[1, 1, 1, 1]}>
									{jobTitles && (
										<Select
											selectedKeys={[jobTitle]}
											onChange={(e) => setJobTitle(e.target.value)}
											label="المسمى الوظيفي"
											size="sm"
										>
											{jobTitles &&
												jobTitles.map((el) => (
													<SelectItem
														className="text-right"
														value={el.id}
														key={el.id}
													>
														{el.title}
													</SelectItem>
												))}
										</Select>
									)}
									{jobTypes && (
										<Select
											selectedKeys={[jobType]}
											onChange={(e) => setJobType(e.target.value)}
											label="نوع الوظيفية"
											size="sm"
										>
											{jobTypes &&
												jobTypes.map((el) => (
													<SelectItem
														className="text-right"
														value={el.id}
														key={el.id}
													>
														{el.name}
													</SelectItem>
												))}
										</Select>
									)}
									<Select
										selectedKeys={[department]}
										onChange={(e) => setDepartment(e.target.value)}
										label="الادارة"
										size="sm"
									>
										{departments &&
											departments.map((el) => (
												<SelectItem
													className="text-right"
													value={el.id}
													key={el.id}
												>
													{el.name}
												</SelectItem>
											))}
									</Select>
									{jobDegrees && (
										<Select
											selectedKeys={[jobDegree]}
											onChange={(e) => setJobDegree(e.target.value)}
											label="الدرجة الوظيفية"
											size="sm"
										>
											{jobDegrees &&
												jobDegrees.map((el) => (
													<SelectItem
														className="text-right"
														key={el.id}
														value={el.id}
													>
														{`${el.degree}`}
													</SelectItem>
												))}
										</Select>
									)}
								</Row>
							)}
						</CardBody>
					</Card>
				</div>
			</form>
		</div>
	);
};

export default BeneficiaryFormPage;
