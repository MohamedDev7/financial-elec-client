import React, { useContext, useEffect, useState } from "react";
import TopBar from "../../components/TopBar/TopBar";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "react-query";
import {
	getAllDuesLists,
	getSmSCount,
	sendMessages,
	updateDuesListSentState,
} from "../../api/serverApi";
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
	Table,
	TableHeader,
	TableColumn,
	TableBody,
	TableRow,
	TableCell,
	Pagination,
	Chip,
	Input,
} from "@heroui/react";

import { Check, X, Envelope, Archive } from "@mynaui/icons-react";
import useNavigateWithQuery from "@/hooks/useNavigateWithQuery";
import { SMSAuthContext } from "../../store/sms-auth-context";

const SMSDuesLists = () => {
	// hooks
	const navigate = useNavigateWithQuery();
	const authCtx = useContext(SMSAuthContext);
	const queryClient = useQueryClient();
	const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

	// state
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [searchParams, setSearchParams] = useSearchParams();
	const page = parseInt(searchParams.get("page")) || 1;
	const rowsPerPage = parseInt(searchParams.get("rowsPerPage")) || 5;
	const [pages, setPages] = useState(1);
	const [total, setTotal] = useState("");
	const [selectedItems, setSelectedItems] = useState(new Set());
	const [selectedItemsArr, setSelectedItemsArr] = useState([]);
	const [duesLists, setDuesLists] = useState([]);

	// dialog mode/payload (no JSX in state)
	// modes: "selectType", "delete", "confirmChangeState", "sendSMS"
	const [dialogMode, setDialogMode] = useState("");
	const [dialogPayload, setDialogPayload] = useState(null);
	// queries

	useQuery({
		queryKey: [
			"duesLists",
			page - 1,
			rowsPerPage,
			"قابل للدفع",
			"",
			"",
			"",
			"",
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
	const { data: messages, refetch: fetchSMSCount } = useQuery({
		queryKey: ["SMSCount", selectedItemsArr],
		queryFn: getSmSCount,
		select: (res) => {
			return res.data;
		},
		onSuccess: (data) => {
			setDialogMode("sendSMS");
			setDialogPayload({ total: data.messages.length });
			onOpen();
		},
		enabled: false,
	});

	// mutations
	const updateSentState = useMutation({
		mutationFn: updateDuesListSentState,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["duesLists"] });
			onClose();
			setSelectedItems(new Set());
			setSelectedItemsArr([]);
		},
		enabled: false,
	});
	const SendMessages = useMutation({
		mutationFn: sendMessages,
		onSuccess: () => {
			toast.success("تم الارسال بنجاح", {
				position: toast.POSITION.TOP_CENTER,
			});
			updateSentState.mutate({
				ids: selectedItemsArr,
			});
		},
		onError: (err) => {
			toast.error(err?.response?.data?.message || "حدث خطأ", {
				position: toast.POSITION.TOP_CENTER,
			});
		},
	});

	// function
	const updateParams = (params) => {
		setSearchParams({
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
	useEffect(() => {
		if (authCtx.currUser) {
			onClose(); // Close dialog when user is logged in
			setUsername(""); // Clear form
			setPassword("");
		}
	}, [authCtx.currUser, onClose]);
	return (
		<div className="w-full h-full overflow-auto ">
			{/* Modal */}
			<Modal isOpen={isOpen} onOpenChange={onOpenChange} size="xl" dir="rtl">
				<ModalContent>
					{() => (
						<>
							<ModalHeader className="flex flex-col gap-1">
								{dialogMode === "sendSMS" && "ارسال رسائل SMS"}
								{dialogMode === "connectToServer" && "اتصال بالسيرفر"}
							</ModalHeader>
							<ModalBody>
								{dialogMode === "sendSMS" && (
									<div dir="rtl">
										<div>
											هل انت متأكد من أرسال {dialogPayload.total} رسالة نصية
											للمستفيدين المضافين في الكشوفات المحددة ؟
										</div>
									</div>
								)}
								{dialogMode === "connectToServer" && (
									<div className="flex flex-col gap-3" dir="rtl">
										<Input
											label="اسم المستخدم"
											value={username}
											onChange={(e) => setUsername(e.target.value)}
										/>
										<Input
											label="كلمة المرور"
											value={password}
											type="password"
											onChange={(e) => setPassword(e.target.value)}
										/>
										<Button
											color="primary"
											onPress={() => {
												authCtx.login({ username, password });
											}}
											isDisabled={authCtx.isConnecting}
										>
											تسجيل الدخول
										</Button>
									</div>
								)}
							</ModalBody>
							<ModalFooter>
								{dialogMode === "sendSMS" && (
									<div className="flex gap-3">
										<Button
											variant="flat"
											onPress={() => {
												onClose();
											}}
											color="warning"
											startContent={<X />}
										>
											الغاء
										</Button>
										<Button
											color="primary"
											onPress={() => {
												SendMessages.mutate({
													messages: messages.messages,
												});
											}}
											startContent={<Check />}
											isDisabled={sendMessages.isLoading}
										>
											تأكيد
										</Button>
									</div>
								)}
							</ModalFooter>
						</>
					)}
				</ModalContent>
			</Modal>

			{/* Main content */}
			<div className="w-full p-5 pb-16">
				{duesLists && (
					<Card>
						<CardHeader className="bg-primary text-default-50 font-bold text-medium">
							المستحقات
						</CardHeader>
						<CardBody>
							<div className="flex justify-end gap-3 mb-4">
								{!authCtx.currUser ? (
									<Button
										onPress={() => {
											setDialogMode("connectToServer");
											onOpen();
										}}
										color="primary"
										// startContent={<Link />}
									>
										اتصال بالسيرفر
									</Button>
								) : (
									<Button
										color="danger"
										onPress={() => {
											authCtx.logout();
											onClose();
										}}
									>
										قطع الاتصال
									</Button>
								)}
								<Button
									onPress={() => {
										fetchSMSCount();
									}}
									color="primary"
									startContent={<Envelope />}
									isDisabled={
										!authCtx.currUser ||
										selectedItemsArr.length === 0 ||
										duesLists.some(
											(el) =>
												selectedItemsArr.includes(el.id) && // el.id is number, selectedItemsArr holds numbers
												!!el.message_sent // true if message_sent is truthy (like 1)
										)
									}
								>
									ارسال رسائل SMS
								</Button>
								<Button
									onPress={() => {
										navigate("./log");
									}}
									color="primary"
									startContent={<Archive />}
									isDisabled={!authCtx.currUser}
								>
									عرض السجل
								</Button>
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
									<TableColumn>العنوان</TableColumn>
									<TableColumn>صافي القيمة</TableColumn>
									<TableColumn>الحالة</TableColumn>
									<TableColumn>النوع</TableColumn>
								</TableHeader>
								<TableBody>
									{duesLists &&
										duesLists.map((duesList) => {
											let chip = "";
											if (duesList.message_sent) {
												chip = (
													<Chip color="success" variant="solid">
														تم الارسال
													</Chip>
												);
											} else {
												chip = (
													<Chip color="warning" variant="solid">
														غير مرسلة
													</Chip>
												);
											}
											return (
												<TableRow key={duesList.id}>
													<TableCell>{duesList.id}</TableCell>
													<TableCell>{duesList.date}</TableCell>
													<TableCell>{duesList.title}</TableCell>
													<TableCell>{duesList.net_amount}</TableCell>
													<TableCell>{chip}</TableCell>
													<TableCell>{duesList.type}</TableCell>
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

export default SMSDuesLists;
