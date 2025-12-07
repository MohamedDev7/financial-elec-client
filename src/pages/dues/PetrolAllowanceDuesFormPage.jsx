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
} from "@heroui/react";

import { X, Save } from "@mynaui/icons-react";

import {
	addDuesList,
	getAllBeneficiaries,
	getAllJobTitles,
} from "../../api/serverApi";

const PetrolAllowanceDuesFormPage = () => {
	// hooks
	const navigate = useNavigate();

	// state

	const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
	const [month, setMonth] = useState("");
	const [literPrice, setLiterPrice] = useState(0);
	const [addedEmployees, setAddedEmployees] = useState([]);
	const [beneficiaries, setBeneficiaries] = useState([]);
	const [amount, setAmount] = useState(0);
	const [netAmount, setNetAmount] = useState(0);
	const [jobTitle, setJobTitle] = useState(new Set([]));
	const [jobTitleArr, setJobTitleArr] = useState([]);

	const [referenceNumber, setReferenceNumber] = useState("");
	// queries
	const { data: jobTitles } = useQuery({
		queryKey: ["jobTitles"],
		queryFn: getAllJobTitles,
		select: (res) => {
			return res.data.titles
				.filter((el) => el.petrol_allowance_amount > 0)
				.map((el) => ({ ...el }));
		},
	});
	useQuery({
		queryKey: ["beneficiaries", "", "", "", ""],
		queryFn: getAllBeneficiaries,
		select: (res) =>
			res.data.beneficiaries
				.filter((el) => el.job_title?.petrol_allowance_amount > 0)
				.map((el) => {
					return {
						...el,
						beneficiary_id: el.id,
						petrol_allowance_amount: el.job_title.petrol_allowance_amount,
					};
				}),
		onSuccess: (res) => {
			setBeneficiaries(res);
			// setAddedEmployees(
			// 	res.filter((el) => el.job_title.petrol_allowance_amount > 0)
			// );
		},
		enabled: !!jobTitles,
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
		let totalValue = 0;
		addedEmployees.forEach((el) => {
			total = total + el.job_title.petrol_allowance_amount;
			totalValue = total * literPrice;
			el.amount = (el.job_title.petrol_allowance_amount * literPrice).toFixed(
				2
			);
			el.net_amount = (
				el.job_title.petrol_allowance_amount * literPrice
			).toFixed(2);
			el.tax = 0;
		});
		setAmount(total.toFixed(2));
		setNetAmount(totalValue.toFixed(2));
	}, [addedEmployees, literPrice]);
	useEffect(() => {
		setJobTitleArr(Array.from(jobTitle));
	}, [jobTitle]);
	useEffect(() => {
		setAddedEmployees(
			beneficiaries.filter((el) => jobTitleArr.includes(`${el.job_title.id}`))
		);
	}, [beneficiaries, jobTitleArr]);

	// handlers
	const referenceNumberChangeHandler = (e) =>
		setReferenceNumber(e.target.value);

	const onSaveHandler = (e) => {
		e.preventDefault();
		const filteredAddedEmployees = addedEmployees.filter(
			(el) => el.amount !== 0
		);
		const payload = {
			reference_number: referenceNumber.replace(/\s+/g, " ").trim(),
			addedEmployees: filteredAddedEmployees,
			date,
			month,
			type: "مخصصات بترول",
			jobTitle: jobTitleArr,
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
									value={referenceNumber}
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
							<Row flex={[1, 1, 5]}>
								<Input
									label="سعر اللتر"
									value={literPrice}
									type="number"
									onChange={(e) => setLiterPrice(e.target.value)}
									size="sm"
									isRequired
								/>
								<Select
									selectedKeys={jobTitle}
									label="المسمى الوظيفي"
									size="sm"
									className="text-right"
									selectionMode="multiple"
									onChange={(e) =>
										setJobTitle(new Set(e.target.value.split(",")))
									}
								>
									{jobTitles &&
										jobTitles.map((el) => (
											<SelectItem className="text-right" key={el.id}>
												{el.title}
											</SelectItem>
										))}
								</Select>
								<></>
							</Row>
						</CardBody>
					</Card>
					{beneficiaries ? (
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
										<TableColumn className="min-w-[88px]">الوظيفة</TableColumn>
										<TableColumn>عدد اللترات</TableColumn>
										<TableColumn>قيمة اللتر</TableColumn>
										<TableColumn className="min-w-[70px]">المبلغ</TableColumn>
									</TableHeader>
									<TableBody>
										{addedEmployees.map((item) => {
											return (
												<TableRow key={item.id}>
													<TableCell>
														<Input
															value={item.name}
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={item.job_title.title}
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={item.job_title.petrol_allowance_amount}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={literPrice}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
													<TableCell>
														<Input
															value={item.amount}
															type="number"
															size="sm"
															isDisabled
															isRequired
														/>
													</TableCell>
												</TableRow>
											);
										})}
										{addedEmployees.length > 0 && (
											<TableRow>
												<TableCell
													colSpan={2}
													className=" font-bold text-large"
												>
													الاجمالي
												</TableCell>

												<TableCell className=" font-bold text-large">
													{amount}
												</TableCell>
												<TableCell className=" font-bold text-large"></TableCell>
												<TableCell
													colSpan={1}
													className=" font-bold text-large"
												>
													{netAmount}
												</TableCell>
											</TableRow>
										)}
									</TableBody>
								</Table>
							</CardBody>
						</Card>
					) : null}
				</div>
			</form>
		</div>
	);
};

export default PetrolAllowanceDuesFormPage;
