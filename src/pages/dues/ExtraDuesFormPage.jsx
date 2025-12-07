import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "react-query";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";

import TopBar from "../../components/TopBar/TopBar";
import Row from "../../UI/row/Row";

import {
	Button,
	Card,
	CardHeader,
	CardBody,
	Table,
	TableHeader,
	TableColumn,
	TableBody,
	TableRow,
	TableCell,
	Input,
	Select,
	SelectItem,
	Tooltip,
	Autocomplete,
	AutocompleteItem,
} from "@heroui/react";

import { X, Save, Trash } from "@mynaui/icons-react";

import {
	addDuesList,
	getAllBeneficiaries,
	getDuesByMonthAndType,
	getAllDeparments,
} from "../../api/serverApi";

const ExtraDuesFormPage = () => {
	// hooks
	const navigate = useNavigate();

	// state
	const [referencNumber, setReferencNumber] = useState("");
	const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
	const [month, setMonth] = useState("");
	const [department, setDepartment] = useState(new Set([]));
	const [departmentArr, setDepartmentArr] = useState([]);
	const [addedEmployees, setAddedEmployees] = useState([]);
	const [beneficiaries, setBeneficiaries] = useState([]);

	const [employeesCount, setEmployeesCount] = useState(0);
	const [amount, setAmount] = useState(0);
	const [tax, setTax] = useState(0);
	const [netAmount, setNetAmount] = useState(0);
	// queries
	const { data: beneficiariesData } = useQuery({
		queryKey: ["beneficiaries", "", "", "", ""],
		queryFn: getAllBeneficiaries,
		select: (res) => res.data.beneficiaries.map((el) => ({ ...el })),
		onSuccess: (res) => {
			setBeneficiaries(res);
		},
	});
	const { data: departments } = useQuery({
		queryKey: ["departments"],
		queryFn: getAllDeparments,
		select: (res) => res.data.departments.map((el) => ({ ...el })),
	});
	const { data: spentDues } = useQuery({
		queryKey: ["spentDues", month, "اضافي"],
		queryFn: getDuesByMonthAndType,
		onSuccess: (res) => {
			const updatedBeneficiaries = beneficiaries.map((beneficiary) => {
				const match = res.data.dues.find(
					(el) => +el.beneficiary_id === +beneficiary.id
				);
				if (match) {
					return { ...beneficiary, spent_hours: match.spent_hours };
				}
				return { ...beneficiary, spent_hours: 0 };
			});
			setBeneficiaries(updatedBeneficiaries);
		},
		enabled: beneficiaries.length > 0 && !!month,
	});
	// mutations
	const saveMutation = useMutation({
		mutationFn: addDuesList,
		onSuccess: () => {
			toast.success("تم إضافة المستحقات بنجاح", {
				position: toast.POSITION.TOP_CENTER,
			});
			navigate("./..");
		},
		onError: (err) => {
			toast.error(err.response?.data?.message || "حدث خطأ", {
				position: toast.POSITION.TOP_CENTER,
			});
		},
	});
	// effects
	useEffect(() => {
		let total = 0;
		let tax = 0;
		let net_amount = 0;
		const updatedBeneficiaries = beneficiaries.map((beneficiary) => {
			const match = addedEmployees.find(
				(employee) => +employee.beneficiary_id === +beneficiary.id
			);
			if (match) return { ...beneficiary, disabled: true };
			return { ...beneficiary, disabled: false };
		});
		addedEmployees.forEach((el) => {
			total = (+total + +el.amount).toFixed(2);
			tax = (+tax + +el.tax).toFixed(2);
			net_amount = (+net_amount + +el.net_amount).toFixed(2);
		});
		setAmount(total);
		setTax(tax);
		setNetAmount(net_amount);
		setBeneficiaries(updatedBeneficiaries);
	}, [addedEmployees]);

	useEffect(() => {
		setDepartmentArr(Array.from(department));
	}, [department]);
	// handlers
	const referenceNumberChangeHandler = (e) => setReferencNumber(e.target.value);

	const employeeChangeHandler = (beneficiary_id, fieldId) => {
		const updated = addedEmployees.map((el) => {
			if (el.id === fieldId) {
				const match = beneficiaries.find((el) => el.id === +beneficiary_id);

				return {
					...el,
					beneficiary_id: beneficiary_id,
					amount: 0,
					extra_hours: 0,
					tax: 0,
					net_amount: 0,
					max_extra_hours: match.job_type.max_extra_hours,
					salary: match.job_degree.salary,
					percentage: 0,
					spent_hours: +match.spent_hours,
				};
			}
			return el;
		});
		// const updatedBeneficiaries = beneficiaries.map((beneficiary) => ({
		// 	...beneficiary,
		// 	disabled: beneficiary.id === +beneficiary_id && true,
		// }));
		// setBeneficiaries(updatedBeneficiaries);
		setAddedEmployees(updated);
	};

	const employeeHoursChangeHandler = (e, employee) => {
		const tax = +beneficiaries.filter(
			(el) => el.id === +employee.beneficiary_id
		)[0]?.job_type?.extra_hours_tax;
		const percentage = Math.round((+e.target.value / 180) * 100) / 100;
		const amount = (percentage * +employee.salary).toFixed(2);
		const taxAmount = ((tax * percentage * +employee.salary) / 100).toFixed(2);
		const updated = addedEmployees.map((el) => {
			if (el.id === employee.id) {
				return {
					...el,
					extra_hours: +e.target.value,
					percentage,
					amount,
					tax: taxAmount,
					net_amount: (+amount - +taxAmount).toFixed(2),
				};
			}
			return el;
		});
		setAddedEmployees(updated);
	};

	const addEmployeeChangeHandler = () => {
		setAddedEmployees((prev) => [
			...prev,
			{
				id: employeesCount + 1,
				amount: 0,
				extra_hours: 0,
				tax: 0,
				net_amount: 0,
				spent_hours: 0,
				max_extra_hours: 0,
				salary: 0,
				percentage: 0,
				beneficiary_id: null,
			},
		]);
		setEmployeesCount((prev) => prev + 1);
	};

	const onSaveHandler = (e) => {
		e.preventDefault();
		const filteredAddedEmployees = addedEmployees.filter(
			(el) => el.amount !== 0 && el.beneficiary_id
		);

		if (addedEmployees.length === 0) {
			toast.error("الرجاء اضافة مستفيد واحد  على الاقل", {
				position: toast.POSITION.TOP_CENTER,
			});
			return;
		}
		const payload = {
			reference_number: referencNumber.replace(/\s+/g, " ").trim(),
			addedEmployees: filteredAddedEmployees,
			date,
			month,
			type: "اضافي",
			department: departmentArr,
		};

		saveMutation.mutate(payload);
	};

	// table columns

	return (
		<div className="w-full h-full overflow-auto">
			<form onSubmit={onSaveHandler}>
				<TopBar
					right={
						<div className="flex gap-3">
							<Button
								variant="flat"
								color="warning"
								onPress={() => navigate("./..")}
								startContent={<X />}
							>
								الغاء
							</Button>
							<Button
								color="primary"
								type="submit"
								isDisabled={saveMutation.isLoading}
								startContent={<Save />}
							>
								حفظ
							</Button>
						</div>
					}
				/>
				<div className="w-full p-5 pb-16">
					<Card>
						<CardHeader className="bg-primary text-default-50 font-bold text-medium">
							بيانات المستند
						</CardHeader>
						<CardBody>
							<Row flex={[2, 1, 1]}>
								<Input
									label="رقم الامر الاداري"
									value={referencNumber}
									onChange={referenceNumberChangeHandler}
									size="sm"
									isRequired
								/>

								<Input
									label="تاريخ الاضافة"
									value={date}
									type="date"
									onChange={(e) => setDate(e.target.value)}
									size="sm"
									isRequired
								/>

								<Select
									value={month}
									label="الشهر"
									size="sm"
									onChange={(e) => setMonth(e.target.value)}
								>
									<SelectItem className="text-right" key={1}>
										يناير
									</SelectItem>
									<SelectItem className="text-right" key={2}>
										فبراير
									</SelectItem>
									<SelectItem className="text-right" key={3}>
										مارس
									</SelectItem>
									<SelectItem className="text-right" key={4}>
										أبريل
									</SelectItem>
									<SelectItem className="text-right" key={5}>
										مايو
									</SelectItem>
									<SelectItem className="text-right" key={6}>
										يونيو
									</SelectItem>
									<SelectItem className="text-right" key={7}>
										يوليو
									</SelectItem>
									<SelectItem className="text-right" key={8}>
										أغسطس
									</SelectItem>
									<SelectItem className="text-right" key={9}>
										سبتمبر
									</SelectItem>
									<SelectItem className="text-right" key={10}>
										أكتوبر
									</SelectItem>
									<SelectItem className="text-right" key={11}>
										نوفمبر
									</SelectItem>
									<SelectItem className="text-right" key={12}>
										ديسمبر
									</SelectItem>
								</Select>
							</Row>
							<Row flex={[1, 1, 1]}>
								<Select
									label="الادارة"
									size="sm"
									className="text-right"
									selectionMode="multiple"
									selectedKeys={departmentArr}
									onChange={(e) =>
										setDepartment(new Set(e.target.value.split(",")))
									}
								>
									{departments &&
										departments.map((el) => (
											<SelectItem className="text-right" key={el.id}>
												{el.name}
											</SelectItem>
										))}
								</Select>
								<></>
								<></>
							</Row>
						</CardBody>
					</Card>

					{beneficiaries && spentDues ? (
						<Card>
							<CardHeader className="bg-primary text-default-50 font-bold text-medium">
								بيانات الموظفين
							</CardHeader>
							<CardBody>
								<Table
									aria-labelledby="employees-table"
									className="min-w-[510px]"
								>
									<TableHeader>
										<TableColumn className="min-w-[350px]">الاسم</TableColumn>
										<TableColumn className="min-w-[88px]">الراتب</TableColumn>
										<TableColumn>
											الحد الاقصى <br />
											(ساعة/الشهر)
										</TableColumn>
										<TableColumn>
											منصرف <br />
											سابقاً
										</TableColumn>
										<TableColumn>النسبة</TableColumn>
										<TableColumn className="min-w-[70px]">
											الساعات <br />
											المضافة
										</TableColumn>
										<TableColumn>المبلغ</TableColumn>
										<TableColumn>الضريبة</TableColumn>
										<TableColumn>صافي المبلغ</TableColumn>
										<TableColumn>خيارات</TableColumn>
									</TableHeader>
									<TableBody>
										{addedEmployees.map((item) => {
											const currentRow = addedEmployees.find(
												(el) => el.id === item.id
											);
											return (
												<TableRow key={item.id}>
													<TableCell>
														<Autocomplete
															// key={color}
															className="max-w-xs"
															label="اسم"
															onSelectionChange={(beneficiary_id) => {
																employeeChangeHandler(beneficiary_id, item.id);
															}}
															isClearable={false}
															value={
																currentRow?.beneficiary_id === null
																	? null
																	: currentRow
															}
														>
															{beneficiaries
																.filter((el) =>
																	departmentArr.includes(`${el.department_id}`)
																)
																.map((el) => (
																	<AutocompleteItem
																		key={el.id}
																		dir="rtl"
																		className="text-right"
																		isDisabled={el.disabled}
																	>
																		{el.name}
																	</AutocompleteItem>
																))}
														</Autocomplete>
													</TableCell>
													<TableCell>
														<Input
															value={currentRow.salary}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={currentRow.max_extra_hours}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={currentRow.spent_hours}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={currentRow.percentage}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={currentRow.extra_hours}
															onChange={(event) => {
																employeeHoursChangeHandler(event, item);
															}}
															type="number"
															min={0}
															max={
																currentRow.max_extra_hours -
																currentRow.spent_hours
															}
															size="sm"
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={currentRow.amount}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={currentRow.tax}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={currentRow.net_amount}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Tooltip content="حذف" placement="top">
															<Button
																isIconOnly
																variant="flat"
																className="bg-danger text-white"
																onPress={() =>
																	setAddedEmployees((prev) =>
																		prev.filter((el) => el.id !== item.id)
																	)
																}
															>
																<Trash />
															</Button>
														</Tooltip>
													</TableCell>
												</TableRow>
											);
										})}
										{addedEmployees.length > 0 && (
											<TableRow>
												<TableCell
													colSpan={6}
													className=" font-bold text-large"
												>
													الاجمالي
												</TableCell>

												<TableCell className=" font-bold text-large">
													{amount}
												</TableCell>
												<TableCell className=" font-bold text-large">
													{tax}
												</TableCell>
												<TableCell
													colSpan={2}
													className=" font-bold text-large"
												>
													{netAmount}
												</TableCell>
											</TableRow>
										)}
									</TableBody>
								</Table>

								<Row>
									<Button color="primary" onPress={addEmployeeChangeHandler}>
										إضافة
									</Button>
								</Row>
							</CardBody>
						</Card>
					) : null}
				</div>
			</form>
		</div>
	);
};

export default ExtraDuesFormPage;
