import React, { useContext, useEffect, useState } from "react";
import TopBar from "../../components/TopBar/TopBar";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "react-query";
import {
	deleteDuesLists,
	getAllDeparments,
	getAllDuesLists,
	getAllDueTypes,
	getDuesListById,
	updateDuesListState,
} from "../../api/serverApi";
import tafqeet from "@/utils/Tafqeet";
import { toast } from "react-toastify";

import {
	Modal,
	ModalContent,
	ModalHeader,
	ModalBody,
	ModalFooter,
	useDisclosure,
	Card,
	CardHeader,
	CardBody,
	Button,
	Select,
	SelectItem,
	Table,
	TableHeader,
	TableColumn,
	TableBody,
	TableRow,
	TableCell,
	Dropdown,
	DropdownTrigger,
	DropdownMenu,
	DropdownItem,
	Pagination,
	RadioGroup,
	Radio,
	Chip,
	Popover,
	PopoverTrigger,
	PopoverContent,
} from "@heroui/react";

import {
	Plus,
	Trash,
	Printer,
	Check,
	X,
	DotsVertical,
	Edit,
	Refresh,
	FilterOne,
} from "@mynaui/icons-react";
import useNavigateWithQuery from "@/hooks/useNavigateWithQuery";
import { tafqeetWithCurrency } from "../../utils/Tafqeet";
import { AuthContext } from "../../store/auth-context";

const DuesListsPage = () => {
	// hooks
	const authCtx = useContext(AuthContext);
	const navigate = useNavigateWithQuery();
	const queryClient = useQueryClient();
	const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

	// state
	// const [selectedRows, setSelectedRows] = useState([]);
	// const [selectedRowsData, setSelectedRowsData] = useState([]);
	const [type, setType] = useState("");
	const [searchParams, setSearchParams] = useSearchParams();
	const page = parseInt(searchParams.get("page")) || 1;
	const rowsPerPage = parseInt(searchParams.get("rowsPerPage")) || 5;
	const [pages, setPages] = useState(1);
	const [total, setTotal] = useState("");
	const [selectedItems, setSelectedItems] = useState(new Set());
	const [selectedItemsArr, setSelectedItemsArr] = useState([]);
	const [duesListToFetch, setDuesListToFetch] = useState(null);
	const [duesLists, setDuesLists] = useState([]);
	const [typeFilter, setTypeFilter] = useState(new Set([]));
	const [typeFilterArr, setTypeFilterArr] = useState([]);
	const [stateFilter, setStateFilter] = useState(new Set([]));
	const [stateFilterArr, setStateFilterArr] = useState([]);
	const [departmentFilter, setDepartmentFilter] = useState(new Set([]));
	const [departmentFilterArr, setDepartmentFilterArr] = useState([]);
	const [idFilter, setIdFilter] = useState("");
	const [monthFilter, setMonthFilter] = useState(new Set([]));
	const [monthFilterArr, setMonthFilterArr] = useState([]);

	const [state, setState] = useState("");
	// dialog mode/payload (no JSX in state)
	// modes: "selectType", "delete", "confirmChangeState", "sendSMS"
	const [dialogMode, setDialogMode] = useState("");
	const [dialogPayload, setDialogPayload] = useState(null);
	// queries
	const { data: departments } = useQuery({
		queryKey: ["departments"],
		queryFn: getAllDeparments,
		select: (res) => res.data.departments,
	});
	useQuery({
		queryKey: [
			"duesLists",
			page - 1,
			rowsPerPage,
			stateFilterArr,
			typeFilterArr,
			departmentFilterArr,
			idFilter,
			monthFilterArr,
		],
		queryFn: getAllDuesLists,
		select: (res) => {
			return res.data;
		},
		onSuccess: (data) => {
			setDuesLists(data.duesLists);
			setPages(Math.ceil(data.total / rowsPerPage));
			setTotal(data.total);
		},
	});
	const { data: dueTypes } = useQuery({
		queryKey: ["dueTypes"],
		queryFn: getAllDueTypes,
		select: (res) => res.data.types.map((el) => el),
	});
	useQuery({
		queryKey: ["duesListData", duesListToFetch?.id],
		queryFn: getDuesListById,
		select: (res) => {
			return res.data.duesList;
		},
		onSuccess: (data) => {
			const dataToPrint = `${data.date.split("T")[0].replace(/-/g, "/")}`;
			let reportTemplate = "";
			let dues = [];
			let total = 0;
			if (data.month === 1) {
				data.month = "يناير";
			} else if (data.month === 2) {
				data.month = "فبراير";
			} else if (data.month === 3) {
				data.month = "مارس";
			} else if (data.month === 4) {
				data.month = "أبريل";
			} else if (data.month === 5) {
				data.month = "مايو";
			} else if (data.month === 6) {
				data.month = "يونيو";
			} else if (data.month === 7) {
				data.month = "يوليو";
			} else if (data.month === 8) {
				data.month = "أغسطس";
			} else if (data.month === 9) {
				data.month = "سبتمبر";
			} else if (data.month === 10) {
				data.month = "أكتوبر";
			} else if (data.month === 11) {
				data.month = "نوفمبر";
			} else if (data.month === 12) {
				data.month = "ديسمبر";
			}
			if (data.type === "غذاءات") {
				reportTemplate = "foodDueList";
				dues = data.dues.map((el) => {
					total = total + +el.amount;
					return {
						...el,
						name: el.beneficiary.name,
						feeding_amount: el.amount / el.feeding_days,
					};
				});
				data.dues = dues;
				data.total_text = tafqeetWithCurrency(total);
			} else if (data.type === "اضافي") {
				reportTemplate = "extraDueList";
				dues = data.dues.map((el) => {
					total = total + +el.amount;
					return {
						...el,
						name: el.beneficiary.name,
						salary: el.beneficiary.job_degree.salary,
						percentage: Math.round((+el.extra_hours / 180) * 100) / 100,
					};
				});
				data.dues = dues;
				data.total_text = tafqeetWithCurrency(total);
			} else if (data.type === "بدل سفر") {
				reportTemplate = "travelAllowanceDueList";
				dues = data.dues.map((el) => {
					total = total + +el.amount;
					return {
						...el,
						name: el.beneficiary.name,
						travel_allowance_amount_100:
							+el.travel_amount_100 / +el.travel_allowance_days_100 || 0,
						travel_allowance_amount_50:
							+el.travel_amount_50 / +el.travel_allowance_days_50 || 0,
						housing_allowance_amount:
							+el.housing_amount /
							(+el.travel_allowance_days_100 + +el.travel_allowance_days_50),
					};
				});
				data.dues = dues;
				data.total_text = tafqeetWithCurrency(total);
			} else if (data.type === "علاوة نوبة") {
				reportTemplate = "shiftBonusDueList";
				dues = data.dues.map((el) => {
					total = total + +el.amount;
					return {
						...el,
						name: el.beneficiary.name,
						salary: el.beneficiary.job_degree.salary,
						wagePerDay: (
							(+el.beneficiary.job_degree.salary * 20) /
							100 /
							30
						).toFixed(2),
					};
				});
				data.dues = dues;
				data.total_text = tafqeetWithCurrency(total);
			} else if (data.type === "مخصصات بترول") {
				reportTemplate = "petrolAllowanceDueList";
				let deparments = [];
				dues = data.dues.map((el) => {
					total = total + +el.amount;
					deparments.push(el.beneficiary.job_title.title);
					return {
						...el,
						name: el.beneficiary.name,
						petrol_allowance_amount:
							el.beneficiary.job_title.petrol_allowance_amount,
					};
				});
				data.title = `مخصصات بترول ل ${[...new Set(deparments)].join(", ")}`;
				data.dues = dues;
				data.total_text = tafqeetWithCurrency(total);
			} else {
				reportTemplate = "otherDueList";
				dues = data.dues.map((el) => {
					total = total + +el.amount;
					return {
						...el,
						name: el.beneficiary.name,
					};
				});
				data.dues = dues;
				data.total_text = tafqeetWithCurrency(total);
			}

			navigate("./print", {
				state: {
					data: {
						...data,
						date: dataToPrint,
					},
					reportTemplate,
				},
			});
		},
		enabled: !!duesListToFetch?.id,
	});

	// const { refetch } = useQuery({
	// 	queryKey: ["duesByListId", selectedRows],
	// 	queryFn: getDuesByDuesListsIds,
	// 	select: (res) => res.data.dues,
	// 	enabled: false,
	// 	onSuccess: (data) => {
	// 		setDialogMode("sendSMS");
	// 		setDialogPayload({ data });
	// 		onOpen();
	// 	},
	// });

	// mutations
	const updateMutation = useMutation({
		mutationFn: updateDuesListState,
		onSuccess: () => {
			toast.success("تم تعديل الحالة بنجاح", {
				position: toast.POSITION.TOP_CENTER,
			});
			queryClient.invalidateQueries({ queryKey: ["duesLists"] });
			onClose();
			setDialogMode("");
			setState("");
			setSelectedItems(new Set());
			setSelectedItemsArr([]);
		},
		onError: (err) => {
			toast.error(err?.response?.data?.message || "حدث خطأ", {
				position: toast.POSITION.TOP_CENTER,
			});
			onClose();
			setDialogMode("");
			setState("");
		},
	});

	// const SendMessages = useMutation({
	// 	mutationFn: sendMessages,
	// 	onSuccess: () => {
	// 		toast.success("تم الارسال بنجاح", {
	// 			position: toast.POSITION.TOP_CENTER,
	// 		});
	// 		setSelectedRows([]);
	// 		setSelectedRowsData([]);
	// 		onClose();
	// 		setDialogMode("");
	// 		setDialogPayload(null);
	// 	},
	// 	onError: (err) => {
	// 		toast.error(err?.response?.data?.message || "حدث خطأ", {
	// 			position: toast.POSITION.TOP_CENTER,
	// 		});
	// 		onClose();
	// 		setDialogMode("");
	// 		setDialogPayload(null);
	// 	},
	// });

	// const approveMutation = useMutation({
	// 	mutationFn: approveDuesList,
	// 	onSuccess: () => {
	// 		toast.success("تمت العملية بنجاح", {
	// 			position: toast.POSITION.TOP_CENTER,
	// 		});
	// 		queryClient.invalidateQueries({ queryKey: ["duesLists"] });
	// 		setSelectedRows([]);
	// 		onClose();
	// 		setDialogMode("");
	// 		setDialogPayload(null);
	// 	},
	// 	onError: (err) => {
	// 		toast.error(err?.response?.data?.message || "حدث خطأ", {
	// 			position: toast.POSITION.TOP_CENTER,
	// 		});
	// 		onClose();
	// 		setDialogMode("");
	// 		setDialogPayload(null);
	// 	},
	// });

	const deleteMutation = useMutation({
		mutationFn: deleteDuesLists,
		onSuccess: () => {
			toast.success("تم الحذف بنجاح", { position: toast.POSITION.TOP_CENTER });
			queryClient.invalidateQueries({ queryKey: ["duesLists"] });
			onClose();
			setDialogMode("");
			// setDialogPayload(null);
		},
		onError: (err) => {
			toast.error(err?.response?.data?.message || "حدث خطأ", {
				position: toast.POSITION.TOP_CENTER,
			});
			onClose();
			setDialogMode("");
			// setDialogPayload(null);
		},
	});

	// logic

	useEffect(() => {
		setTypeFilterArr(Array.from(typeFilter));
	}, [typeFilter]);
	useEffect(() => {
		setStateFilterArr(Array.from(stateFilter));
	}, [stateFilter]);
	useEffect(() => {
		setDepartmentFilterArr(Array.from(departmentFilter));
	}, [departmentFilter]);
	useEffect(() => {
		setMonthFilterArr(Array.from(monthFilter));
	}, [monthFilter]);
	// function
	const updateParams = (params) => {
		setSearchParams({
			typeFilter,
			stateFilter,
			departmentFilter,
			idFilter,
			monthFilter,
			page,
			rowsPerPage,
			...params, // overwrite changed
		});
	};
	const onRowsPerPageChange = (e) => {
		const newRowsPerPage = Number(e.target.value);
		updateParams({ rowsPerPage: newRowsPerPage.toString(), page: "1" });
	};
	const handlePageChange = (newPage) => {
		updateParams({
			page: newPage.toString(),
			rowsPerPage: rowsPerPage.toString(),
		});
	};
	useEffect(() => {
		const arrayOfIds = Array.from(selectedItems);
		setSelectedItemsArr(arrayOfIds.map((el) => +el));
	}, [selectedItems, duesLists]);

	return (
		<div className="w-full h-full overflow-auto ">
			{/* Modal */}
			<Modal isOpen={isOpen} onOpenChange={onOpenChange} size="xl">
				<ModalContent>
					{() => (
						<>
							<ModalHeader className="flex flex-col gap-1">
								{dialogMode === "selectType" && "نوع الاستحقاق"}
								{dialogMode === "delete" ||
									("groupDelete" && "حذف كشف مستحقات")}
								{dialogMode === "confirmChangeState" && "صرف مستحقات"}
								{dialogMode === "sendSMS" && "ارسال رسائل SMS"}
								{dialogMode === "changeState" && "تغيير حالة الكشف"}
							</ModalHeader>
							<ModalBody>
								{dialogMode === "selectType" && (
									<div className="flex flex-col gap-2">
										<Select
											label="نوع الاستحقاق"
											selectedKeys={type ? [type] : []}
											onSelectionChange={(keys) => {
												const val = Array.from(keys)[0] || "";
												setType(val);
											}}
											placeholder="اختر نوع الاستحقاق"
											size="sm"
										>
											{dueTypes?.map((el) => (
												<SelectItem key={el.name}>{el.name}</SelectItem>
											))}
										</Select>
									</div>
								)}
								{dialogMode === "delete" && (
									<div>
										{`هل انت متاكد من حذف كشف المستحقات رقم ${dialogPayload?.id} بعنوان ${dialogPayload?.title} ؟`}
									</div>
								)}
								{dialogMode === "groupDelete" && (
									<div dir="rtl">
										<div>هل انت متأكد من حذف الكشوفات التالية:</div>
										<ol>
											{selectedItemsArr.map((el) => {
												const item = duesLists.filter(
													(ele) => ele.id === el
												)[0];

												return (
													<li key={item.id}>
														{item.id} - {item.title}
													</li>
												);
											})}
										</ol>
									</div>
								)}
								{dialogMode === "changeState" && (
									<>
										<div className="flex flex-col gap-2">
											<RadioGroup
												label="حالة الكشف"
												orientation="horizontal"
												dir="rtl"
												value={state}
												onValueChange={setState}
											>
												<Radio
													isDisabled={duesLists.some(
														(el) =>
															selectedItems.has(`${el.id}`) &&
															(el.state === "قابل للدفع" || el.state === "مغلق")
													)}
													value="تحت المراجعة"
												>
													تحت المراجعة
												</Radio>
												<Radio
													isDisabled={duesLists.some(
														(el) =>
															selectedItems.has(`${el.id}`) &&
															(el.state === "قابل للدفع" || el.state === "مغلق")
													)}
													value="تمت المراجعة"
												>
													تمت المراجعة
												</Radio>
												<Radio
													isDisabled={duesLists.some(
														(el) =>
															selectedItems.has(`${el.id}`) &&
															(el.state === "تمت المراجعة" ||
																el.state === "تحت المراجعة")
													)}
													value="مغلق"
												>
													مغلق
												</Radio>
											</RadioGroup>
										</div>
									</>
								)}
							</ModalBody>
							<ModalFooter>
								{(dialogMode === "selectType" ||
									dialogMode === "delete" ||
									dialogMode === "groupDelete" ||
									dialogMode === "changeState" ||
									dialogMode === "sendSMS") && (
									<div className="flex gap-3">
										<Button
											variant="flat"
											onPress={() => {
												setState("");
												onClose();
											}}
											color="warning"
											startContent={<X />}
										>
											الغاء
										</Button>
										{dialogMode === "selectType" && (
											<Button
												color="primary"
												onPress={() => {
													if (type === "غذاءات") {
														navigate("./FoodDuesFormPage");
													}
													if (type === "اضافي") {
														navigate("./extraDuesFormPage");
													}
													if (type === "علاوة نوبة") {
														navigate("./shiftBonusDuesFormPage");
													}
													if (type === "بدل سفر") {
														navigate("./travelAllowanceDuesFormPage");
													}
													if (type === "مخصصات بترول") {
														navigate("./petrolAllowanceDuesFormPage");
													}
													if (type === "اخرى") {
														navigate("./otherDuesFormPage");
													}
													onClose();
												}}
												isDisabled={!type}
												startContent={<Check />}
											>
												تأكيد
											</Button>
										)}
										{dialogMode === "delete" && (
											<Button
												color="danger"
												onPress={() => {
													if (dialogPayload?.id)
														deleteMutation.mutate(dialogPayload.id);
												}}
												startContent={<Trash />}
											>
												تأكيد
											</Button>
										)}
										{dialogMode === "groupDelete" && (
											<Button
												color="danger"
												onPress={() => {
													deleteMutation.mutate(selectedItemsArr);
												}}
												startContent={<Trash />}
											>
												تأكيد
											</Button>
										)}
										{dialogMode === "changeState" && (
											<Button
												color="primary"
												onPress={() => {
													updateMutation.mutate({
														duesLists: selectedItemsArr,
														state: state,
													});
												}}
												isDisabled={!state}
												startContent={<Check />}
											>
												تأكيد
											</Button>
										)}
									</div>
								)}
							</ModalFooter>
						</>
					)}
				</ModalContent>
			</Modal>
			{/* TopBar */}
			<TopBar
				right={
					<Button
						color="primary"
						onPress={() => {
							setDialogMode("selectType");
							onOpen();
						}}
						startContent={<Plus />}
						isDisabled={!authCtx.permissions["اضافة كشف مستحقات"]}
					>
						اضافة
					</Button>
				}
			/>

			{/* Main content */}
			<div className="w-full p-5 pb-16">
				{duesLists && (
					<Card>
						<CardHeader className="bg-primary text-default-50 font-bold text-medium">
							المستحقات
						</CardHeader>
						<CardBody>
							<div className="flex justify-between gap-3 mb-4 w-full ">
								<div className="flex gap-3">
									<Popover placement="bottom" dir="rtl">
										<PopoverTrigger>
											<Button variant="bordered" startContent={<FilterOne />}>
												فلاتر
											</Button>
										</PopoverTrigger>
										<PopoverContent>
											<div className="px-1 py-2 w-[300px] flex flex-col gap-3 ">
												<Select
													label="نوع الاستحقاق"
													selectionMode="multiple"
													selectedKeys={typeFilterArr}
													onChange={(e) => {
														setTypeFilter(new Set(e.target.value.split(",")));
														updateParams({ typeFilter: e.target.value });
													}}
													size="sm"
												>
													{dueTypes?.map((el) => (
														<SelectItem className="text-right" key={el.name}>
															{el.name}
														</SelectItem>
													))}
												</Select>
												<Select
													label="الحالة"
													selectionMode="multiple"
													selectedKeys={stateFilterArr}
													onChange={(e) => {
														setStateFilter(new Set(e.target.value.split(",")));
														updateParams({ stateFilter: e.target.value });
													}}
													size="sm"
												>
													<SelectItem className="text-right" key="تحت المراجعة">
														تحت المراجعة
													</SelectItem>
													<SelectItem className="text-right" key="تمت المراجعة">
														تمت المراجعة
													</SelectItem>
													<SelectItem className="text-right" key="مغلق">
														مغلق
													</SelectItem>
													<SelectItem className="text-right" key="قابل للدفع">
														قابل للدفع
													</SelectItem>
												</Select>
												<Select
													label="الادارة"
													size="sm"
													className="text-right"
													selectionMode="multiple"
													selectedKeys={departmentFilter}
													onChange={(e) => {
														setDepartmentFilter(
															new Set(e.target.value.split(","))
														);
														updateParams({ departmentFilter: e.target.value });
													}}
												>
													{departments &&
														departments.map((el) => (
															<SelectItem className="text-right" key={el.id}>
																{el.name}
															</SelectItem>
														))}
												</Select>
												<Select
													selectedKeys={monthFilter}
													label="الشهر"
													size="sm"
													selectionMode="multiple"
													onChange={(e) => {
														setMonthFilter(new Set(e.target.value.split(",")));
														updateParams({ monthFilter: e.target.value });
													}}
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
											</div>
										</PopoverContent>
									</Popover>
								</div>
								<div className="flex gap-3 ">
									<Button
										onPress={() => {
											setDialogMode("changeState");
											onOpen();
										}}
										color="primary"
										startContent={<Refresh />}
										isDisabled={
											selectedItemsArr.length === 0 ||
											!authCtx.permissions["تعديل كشف مستحقات"]
										}
									>
										تغيير حالة الكشف
									</Button>
									<Button
										onPress={() => {
											setDialogMode("groupDelete");
											setDialogPayload({
												ids: selectedItemsArr,
											});
											onOpen();
										}}
										color="danger"
										startContent={<Trash />}
										isDisabled={
											selectedItemsArr.length === 0 ||
											duesLists.some(
												(el) =>
													selectedItems.has(`${el.id}`) && el.state === "مغلق"
											) ||
											duesLists.some(
												(el) =>
													selectedItems.has(`${el.id}`) &&
													el.state === "تمت المراجعة"
											) ||
											duesLists.some(
												(el) =>
													selectedItems.has(`${el.id}`) &&
													el.state === "قابل للدفع"
											) ||
											!authCtx.permissions["حذف كشف مستحقات"]
										}
									>
										حذف
									</Button>
								</div>
							</div>

							<Table
								aria-labelledby="table"
								bottomContent={
									<div className="py-2 px-2 flex justify-between items-center">
										<span className="text-default-400 text-small">
											الاجمالي {total} حركة
										</span>
										<Pagination
											key={pages}
											isCompact
											showControls
											showShadow
											color="primary"
											page={page}
											total={pages}
											onChange={handlePageChange}
										/>
										<label className="flex items-center text-default-400 text-small">
											النتائج لكل صفحة:
											<select
												className="bg-transparent outline-none text-default-400 text-small"
												onChange={onRowsPerPageChange}
												value={rowsPerPage}
											>
												<option value="5">5</option>
												<option value="10">10</option>
												<option value="15">15</option>
											</select>
										</label>
									</div>
								}
								selectionMode="multiple"
								selectedKeys={selectedItems}
								onSelectionChange={(keys) => {
									if (typeof keys === "string" && keys === "all") {
										setSelectedItems(
											new Set(duesLists.map((item) => `${item.id}`))
										);
									} else {
										setSelectedItems(new Set(keys));
									}
								}}
								bottomContentPlacement="outside"
							>
								<TableHeader>
									<TableColumn>م</TableColumn>
									<TableColumn>التاريخ</TableColumn>
									<TableColumn>الامر الاداري</TableColumn>
									<TableColumn>صافي القيمة</TableColumn>
									<TableColumn>الحالة</TableColumn>
									<TableColumn>النوع</TableColumn>
									<TableColumn>خيارات</TableColumn>
								</TableHeader>
								<TableBody>
									{duesLists &&
										duesLists.map((duesList) => {
											const disabledActions = [];
											let chip = "";
											if (
												duesList.state === "تمت المراجعة" ||
												duesList.state === "قابل للدفع" ||
												duesList.state === "مغلق"
											) {
												disabledActions.push("delete");
												disabledActions.push("edit");
											}
											if (duesList.is_paid && duesList.state === "قابل للدفع") {
												chip = (
													<Chip color="success" variant="solid">
														مُستلمة
													</Chip>
												);
											} else if (duesList.state === "قابل للدفع") {
												chip = (
													<Chip color="primary" variant="solid">
														{duesList.state}
													</Chip>
												);
											} else if (duesList.state === "تمت المراجعة") {
												chip = (
													<Chip className="bg-success-100" variant="solid">
														{duesList.state}
													</Chip>
												);
											} else if (duesList.state === "تحت المراجعة") {
												chip = (
													<Chip color="warning" variant="solid">
														{duesList.state}
													</Chip>
												);
											} else if (duesList.state === "مغلق") {
												chip = (
													<Chip color="default" variant="solid">
														{duesList.state}
													</Chip>
												);
											}
											return (
												<TableRow key={duesList.id}>
													<TableCell>{duesList.id}</TableCell>
													<TableCell>{duesList.date}</TableCell>
													<TableCell>{duesList.reference_number}</TableCell>
													<TableCell>{duesList.net_amount}</TableCell>
													<TableCell>{chip}</TableCell>
													<TableCell>{duesList.type}</TableCell>
													<TableCell>
														<div className="relative flex justify-center items-center gap-2">
															<Dropdown>
																<DropdownTrigger>
																	<Button isIconOnly variant="light">
																		<DotsVertical size="40" />
																	</Button>
																</DropdownTrigger>
																<DropdownMenu
																	disabledKeys={disabledActions}
																	onAction={(key) => {
																		if (key === "edit") {
																			if (duesList.type === "غذاءات") {
																				navigate("./FoodDuesFormPage/edit", {
																					state: { id: duesList.id },
																				});
																			} else if (duesList.type === "اضافي") {
																				navigate("./ExtraDuesFormPage/edit", {
																					state: { id: duesList.id },
																				});
																			} else if (
																				duesList.type === "علاوة نوبة"
																			) {
																				navigate(
																					"./ShiftBonusDuesFormPage/edit",
																					{
																						state: { id: duesList.id },
																					}
																				);
																			} else if (duesList.type === "بدل سفر") {
																				navigate(
																					"./TravelAllowanceDuesFormPage/edit",
																					{
																						state: { id: duesList.id },
																					}
																				);
																			} else if (
																				duesList.type === "مخصصات بترول"
																			) {
																				navigate(
																					"./PetrolAllowanceDuesFormPage/edit",
																					{
																						state: { id: duesList.id },
																					}
																				);
																			} else {
																				navigate("./OtherDuesFormPage/edit", {
																					state: { id: duesList.id },
																				});
																			}
																		}
																		if (key === "print") {
																			setDuesListToFetch({
																				id: duesList.id,
																			});
																		}

																		if (key === "delete") {
																			setDialogMode("delete");
																			setDialogPayload({
																				id: duesList.id,
																				title: duesList.title,
																			});
																			onOpen();
																		}
																	}}
																>
																	<DropdownItem
																		key="edit"
																		startContent={<Edit />}
																		isDisabled={
																			!authCtx.permissions["تعديل كشف مستحقات"]
																		}
																	>
																		تعديل
																	</DropdownItem>
																	<DropdownItem
																		key="print"
																		startContent={<Printer />}
																	>
																		طباعة
																	</DropdownItem>
																	<DropdownItem
																		key="delete"
																		className="text-danger"
																		color="danger"
																		startContent={<Trash />}
																		isDisabled={
																			!authCtx.permissions["حذف كشف مستحقات"]
																		}
																	>
																		حذف
																	</DropdownItem>
																</DropdownMenu>
															</Dropdown>
														</div>
													</TableCell>
												</TableRow>
											);
										})}
								</TableBody>
							</Table>
						</CardBody>
					</Card>
				)}
			</div>
		</div>
	);
};

export default DuesListsPage;
