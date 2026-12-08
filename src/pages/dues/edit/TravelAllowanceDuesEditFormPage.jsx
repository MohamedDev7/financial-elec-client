import React, { useEffect, useState } from "react";
import { useMutation, useQuery } from "react-query";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";

import TopBar from "../../../components/TopBar/TopBar";
import Row from "../../../UI/row/Row";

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

import { X, Save, Trash, Plus } from "@mynaui/icons-react";
import BulkAddBeneficiariesModal from "../../../components/BulkAddBeneficiariesModal";

import {
	getAllBeneficiaries,
	getDuesListById,
	updateDuesList,
	getDuesByMonthAndType,
	getAllDeparments,
} from "../../../api/serverApi";

const TravelAllowanceDuesFormPage = () => {
	// hooks
	const navigate = useNavigate();
	const info = useLocation();

	// state

	const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
	const [month, setMonth] = useState("");
	const [department, setDepartment] = useState(new Set([]));
	const [departmentArr, setDepartmentArr] = useState([]);
	const [addedEmployees, setAddedEmployees] = useState([]);
	const [beneficiaries, setBeneficiaries] = useState([]);
	const [isBulkAddOpen, setIsBulkAddOpen] = useState(false);

	const [employeesCount, setEmployeesCount] = useState(0);
	const [amount, setAmount] = useState(0);
	const [tax, setTax] = useState(0);
	const [netAmount, setNetAmount] = useState(0);
	const [referenceNumber, setReferenceNumber] = useState("");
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
	const { data: duesListData } = useQuery({
		queryKey: ["duesListData", info.state?.id],
		queryFn: getDuesListById,
		select: (res) => {
			return res.data.duesList;
		},
		onSuccess: (data) => {
			if (data.state !== "تحت المراجعة") {
				toast.error("لا يمكن تعديل هذا الكشف لأن حالته ليست (تحت المراجعة)", {
					position: toast.POSITION.TOP_CENTER,
				});
				navigate("./../..");
				return;
			}

			setReferenceNumber(data.reference_number);
			setDate(data.date);
			setMonth(`${data.month}`);
			setDepartment(new Set(data.department_id.split(",")));
		},
		enabled: !!info.state,
	});
	const { data: spentDues } = useQuery({
		queryKey: ["spentDues", month, "بدل سفر"],
		queryFn: getDuesByMonthAndType,
		onSuccess: (res) => {
			const updatedBeneficiaries = beneficiaries.map((beneficiary) => {
				const match = res.data.dues.find(
					(el) => +el.beneficiary_id === +beneficiary.id
				);
				const due = duesListData.dues.filter(
					(due) => due.beneficiary_id === beneficiary.id
				)[0];

				if (match) {
					return {
						...beneficiary,
						spent_days_100:
							+match.spent_days_100 - due?.travel_allowance_days_100 || 0,
						spent_days_50:
							+match.spent_days_50 - due?.travel_allowance_days_50 || 0,
					};
				}
				return { ...beneficiary, spent_days_100: 0, spent_days_50: 0 };
			});

			const employees = duesListData.dues.map((el, i) => {
				return {
					id: i + 1,
					db_id: el.id,
					beneficiary_id: `${el.beneficiary_id}`,
					amount: el.amount,
					days: +el.travel_allowance_days_50 + +el.travel_allowance_days_100,
					travel_allowance_days_100: +el.travel_allowance_days_100,
					travel_allowance_days_50: +el.travel_allowance_days_50,
					tax: el.tax,
					net_amount: el.net_amount,
					max_travel_allowance_days:
						el.beneficiary.job_type.max_travel_allowance_days,
					travel_amount_100: el.travel_amount_100,
					travel_amount_50: el.travel_amount_50,
					travel_allowance_tax: el.beneficiary.job_type.travel_allowance_tax,
					travel_allowance_amount: +updatedBeneficiaries.filter(
						(ele) => ele.id === el.beneficiary_id
					)[0].travel_allowance_amount,
					housing_allowance_amount: +updatedBeneficiaries.filter(
						(ele) => ele.id === el.beneficiary_id
					)[0].housing_allowance_amount,
					housing_amount: el.housing_amount,
					spent_days_100: +updatedBeneficiaries.filter(
						(ele) => ele.id === el.beneficiary_id
					)[0].spent_days_100,
					spent_days_50: +updatedBeneficiaries.filter(
						(ele) => ele.id === el.beneficiary_id
					)[0].spent_days_50,
				};
			});
			setEmployeesCount(employees.length);
			setAddedEmployees(employees);
			setBeneficiaries(updatedBeneficiaries);
		},
		enabled: beneficiaries.length > 0 && !!duesListData && !!month,
	});

	// mutations

	const updateMutation = useMutation({
		mutationFn: updateDuesList,
		onSuccess: () => {
			toast.success("تم تعديل كشف المستحقات بنجاح", {
				position: toast.POSITION.TOP_CENTER,
			});
			navigate("./../..");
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
		if (beneficiariesData && duesListData) {
			const updatedBeneficiaries = beneficiariesData
				// .filter((el) => departmentArr.includes(`${el.department_id}`))
				.map((beneficiary) => {
					const match = beneficiaries.filter(
						(el) => +el.beneficiary_id === +beneficiary.beneficiary_id
					);
					const due = duesListData.dues.filter(
						(due) => due.beneficiary_id === beneficiary.id
					)[0];
					if (match) {
						return {
							...beneficiary,
							spent_days_100:
								+match.spent_days_100 - due?.travel_allowance_days_100 || 0,
							spent_days_50:
								+match.spent_days_50 - due?.travel_allowance_days_50 || 0,
						};
					}
					return { ...beneficiary, spent_days_100: 0, spent_days_50: 0 };
				});
			setBeneficiaries(updatedBeneficiaries);
		}
	}, [beneficiariesData, departmentArr, duesListData]);
	useEffect(() => {
		setDepartmentArr(Array.from(department));
	}, [department]);
	// handlers
	const referenceNumberChangeHandler = (e) =>
		setReferenceNumber(e.target.value);

	const employeeChangeHandler = (beneficiary_id, fieldId) => {
		const updated = addedEmployees.map((el) => {
			if (el.id === fieldId) {
				const match = beneficiaries.find((el) => el.id === +beneficiary_id);
				if (!match) {
					return {
						...el,
						beneficiary_id: "",
						amount: 0,
						days: 0,
						travel_allowance_days_100: 0,
						travel_allowance_days_50: 0,
						tax: 0,
						net_amount: 0,
						max_travel_allowance_days: 0,
						travel_allowance_tax: 0,
						travel_allowance_amount: 0,
						housing_allowance_amount: 0,
						housing_amount: 0,
						spent_days_100: 0,
						spent_days_50: 0,
					};
				}

				return {
					...el,
					beneficiary_id: beneficiary_id,
					amount: 0,
					days: 0,
					travel_allowance_days_100: 0,
					travel_allowance_days_50: 0,
					tax: 0,
					net_amount: 0,
					max_travel_allowance_days: match?.job_type?.max_travel_allowance_days || 0,
					travel_allowance_tax: match?.job_type?.travel_allowance_tax || 0,
					travel_allowance_amount: match?.travel_allowance_amount || 0,
					housing_allowance_amount: match?.housing_allowance_amount || 0,
					housing_amount: 0,
					spent_days_100: +match?.spent_days_100 || 0,
					spent_days_50: +match?.spent_days_50 || 0,
				};
			}
			return el;
		});
		setAddedEmployees(updated);
	};
	const employeeDaysChangeHandler = (e, employee) => {
		const tax =
			+beneficiaries.find((el) => el.id === +employee.beneficiary_id)?.job_type
				?.travel_allowance_tax || 0;
		const inputValue = Number(e.target.value);
		const maxDays = employee.max_travel_allowance_days || 0;
		const spent100 = Number(employee.spent_days_100);
		const spent50 = Number(employee.spent_days_50);
		const currentTotal = spent100 + spent50;

		if (inputValue + currentTotal > maxDays) {
			toast.error("تجاوزت الحد الاقصى لايام السفر", {
				position: toast.POSITION.TOP_CENTER,
			});
			return;
		}

		const max100 = 10;
		const remaining100 = Math.max(0, max100 - spent100);
		const days_100 = Math.min(inputValue, remaining100);
		const days_50 = Math.max(0, inputValue - days_100);

		const travel_amount_100 = days_100 * employee.travel_allowance_amount;
		const travel_amount_50 = days_50 * employee.travel_allowance_amount * 0.5;
		const housing_amount = inputValue * employee.housing_allowance_amount;

		const amount = (
			travel_amount_100 +
			travel_amount_50 +
			housing_amount
		).toFixed(2);
		const taxAmount = ((tax * amount) / 100).toFixed(2);

		const updated = addedEmployees.map((el) => {
			if (el.id === employee.id) {
				return {
					...el,
					days: inputValue,
					amount,
					travel_amount_50,
					travel_allowance_days_100: days_100,
					travel_allowance_days_50: days_50,
					travel_amount_100,
					housing_amount,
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
				days: 0,
				travel_allowance_days_100: 0,
				travel_allowance_days_50: 0,
				tax: 0,
				net_amount: 0,
				spent_days_100: 0,
				spent_days_50: 0,
				travel_amount_100: 0,
				travel_amount_50: 0,
				housing_amount: 0,
				max_travel_allowance_days: 0,
				beneficiary_id: null,
			},
		]);
		setEmployeesCount((prev) => prev + 1);
	};

	const handleBulkAdd = (selectedBeneficiaries) => {
		let currentCount = employeesCount;
		const newRows = selectedBeneficiaries.map((b) => {
			currentCount++;
			return {
				id: currentCount,
				amount: 0,
				days: 0,
				travel_allowance_days_100: 0,
				travel_allowance_days_50: 0,
				tax: 0,
				net_amount: 0,
				spent_days_100: +b.spent_days_100 || 0,
				spent_days_50: +b.spent_days_50 || 0,
				travel_amount_100: 0,
				travel_amount_50: 0,
				housing_amount: 0,
				travel_allowance_amount: b.travel_allowance_amount || 0,
				housing_allowance_amount: b.housing_allowance_amount || 0,
				max_travel_allowance_days: b.job_type?.max_travel_allowance_days || 0,
				beneficiary_id: `${b.id}`,
			};
		});
		setAddedEmployees((prev) => [...prev, ...newRows]);
		setEmployeesCount(currentCount);
	};

	const onSaveHandler = (e) => {
		e.preventDefault();
		if (duesListData?.state !== "تحت المراجعة") {
			toast.error("لا يمكن تعديل هذا الكشف لأن حالته ليست (تحت المراجعة)", {
				position: toast.POSITION.TOP_CENTER,
			});
			return;
		}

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
			reference_number: referenceNumber.replace(/\s+/g, " ").trim(),
			addedEmployees: filteredAddedEmployees,
			date,
			month,
			type: "بدل سفر",
			department: departmentArr,
		};

		updateMutation.mutate({ ...payload, id: info.state.id });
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
								onPress={() => navigate("./../..")}
								startContent={<X />}
							>
								الغاء
							</Button>
							<Button
								color="primary"
								type="submit"
								isDisabled={updateMutation.isLoading || duesListData?.state !== "تحت المراجعة"}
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
									value={referenceNumber}
									onChange={referenceNumberChangeHandler}
									placeholder="اكتب العنوان"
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
									selectedKeys={month}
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
									selectedKeys={departmentArr}
									className="text-right"
									selectionMode="multiple"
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
										<TableColumn>
											منصرف <br />
											سابقاً
										</TableColumn>
										<TableColumn className="min-w-[70px]">
											الايام <br />
											المضافة
										</TableColumn>
										<TableColumn>بدل سفر (100%)</TableColumn>
										<TableColumn>بدل سفر (50%)</TableColumn>
										<TableColumn>بدل سكن </TableColumn>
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
															className="max-w-xs"
															label="اسم"
															onSelectionChange={(beneficiary_id) => {
																employeeChangeHandler(beneficiary_id, item.id);
															}}
															isClearable={false}
															selectedKey={
																currentRow?.beneficiary_id
																	? `${currentRow.beneficiary_id}`
																	: null
															}
														>
															{beneficiaries
																.filter(
																	(el) =>
																		departmentArr.length === 0 ||
																		departmentArr.includes(`${el.department_id}`) ||
																		`${el.id}` === `${currentRow?.beneficiary_id}`
																)
																.map((el) => (
																	<AutocompleteItem
																		key={`${el.id}`}
																		textValue={el.name}
																		dir="rtl"
																		className="text-right"
																		isDisabled={
																			el.disabled &&
																			`${el.id}` !== `${currentRow?.beneficiary_id}`
																		}
																	>
																		{el.name}
																	</AutocompleteItem>
																))}
														</Autocomplete>
													</TableCell>
													<TableCell>
														<Input
															value={
																currentRow.spent_days_100 +
																currentRow.spent_days_50
															}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={currentRow.days}
															onChange={(event) => {
																employeeDaysChangeHandler(event, item);
															}}
															type="number"
															min={0}
															max={
																currentRow.max_travel_allowance_days -
																currentRow.spent_days_100 -
																currentRow.spent_days_50
															}
															size="sm"
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={currentRow.travel_amount_100}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={currentRow.travel_amount_50}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>

													<TableCell>
														<Input
															value={currentRow.housing_amount}
															type="number"
															size="sm"
															isDisabled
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
													colSpan={5}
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
													colSpan={3}
													className=" font-bold text-large"
												>
													{netAmount}
												</TableCell>
											</TableRow>
										)}
									</TableBody>
								</Table>

								<div className="flex justify-start items-center mt-4" dir="rtl">
									<Button
										color="primary"
										onPress={() => setIsBulkAddOpen(true)}
										isDisabled={!departmentArr || departmentArr.length === 0}
										startContent={<Plus />}
									>
										إضافة
									</Button>
								</div>
							</CardBody>
						</Card>
					) : null}

					<BulkAddBeneficiariesModal
						isOpen={isBulkAddOpen}
						onClose={() => setIsBulkAddOpen(false)}
						beneficiaries={beneficiaries}
						departmentArr={departmentArr}
						addedEmployees={addedEmployees}
						onAdd={handleBulkAdd}
					/>
				</div>
			</form>
		</div>
	);
};

export default TravelAllowanceDuesFormPage;
