import React, { useContext, useEffect, useState } from "react";
import TopBar from "../../components/TopBar/TopBar";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "react-query";
import {
	getSMSLogs,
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
	Select,
	SelectItem,
} from "@heroui/react";

import { Plus, Check, X, Envelope, Archive } from "@mynaui/icons-react";
import useNavigateWithQuery from "@/hooks/useNavigateWithQuery";
import { SMSAuthContext } from "../../store/sms-auth-context";

const SMSLogs = () => {
	// hooks
	const navigate = useNavigateWithQuery();
	const authCtx = useContext(SMSAuthContext);
	const queryClient = useQueryClient();
	const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

	// state

	const [searchParams, setSearchParams] = useSearchParams();
	const page = parseInt(searchParams.get("page")) || 1;
	const rowsPerPage = parseInt(searchParams.get("rowsPerPage")) || 5;
	const [pages, setPages] = useState(1);
	const [total, setTotal] = useState("");
	const [selectedItems, setSelectedItems] = useState(new Set());
	const [selectedItemsArr, setSelectedItemsArr] = useState([]);
	const [messages, setMessages] = useState([]);
	const [numberFilter, setNumberFilter] = useState("");
	const [textFilter, setTextFilter] = useState("");
	const [statusFilter, setStatusFilter] = useState([]);

	// dialog mode/payload (no JSX in state)
	// modes: "selectType", "delete", "confirmChangeState", "sendSMS"
	const [dialogMode, setDialogMode] = useState("");
	const [dialogPayload, setDialogPayload] = useState(null);
	// queries

	useQuery({
		queryKey: [
			"getSMSLogs",
			page - 1,
			rowsPerPage,
			numberFilter,
			textFilter,
			statusFilter,
		],
		queryFn: getSMSLogs,
		select: (res) => {
			return res.data;
		},
		onSuccess: (data) => {
			setMessages(data.messages);
			setPages(Math.ceil(data.total / rowsPerPage));
			setTotal(data.total);
		},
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
			numberFilter,
			textFilter,
			statusFilter,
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
	}, [selectedItems, messages]);

	return (
		<div className="w-full h-full overflow-auto ">
			{/* Modal */}
			<Modal isOpen={isOpen} onOpenChange={onOpenChange} size="xl" dir="rtl">
				<ModalContent>
					{() => (
						<>
							<ModalHeader className="flex flex-col gap-1">
								{dialogMode === "sendSMS" && "ارسال رسائل SMS"}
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
			{/* TopBar */}
			<TopBar
				right={
					<Button
						color="warning"
						onPress={() => {
							navigate("./../");
						}}
					>
						رجوع
					</Button>
				}
			/>
			{/* Main content */}
			<div className="w-full p-5 pb-16">
				{messages && (
					<Card>
						<CardHeader className="bg-primary text-default-50 font-bold text-medium">
							المستحقات
						</CardHeader>
						<CardBody>
							<div className="flex justify-end gap-3 mb-4">
								<div className="flex gap-3 mb-4 ml-auto">
									<Input
										value={numberFilter}
										label="رقم المستلم"
										onChange={(e) => setNumberFilter(e.target.value)}
										size="sm"
										className="w-[200px]"
									/>
									<Input
										value={textFilter}
										label="نص الرسالة"
										onChange={(e) => setTextFilter(e.target.value)}
										size="sm"
										className="w-[200px]"
									/>
									<Select
										value={statusFilter}
										label="حالة الرسالة"
										onChange={(e) => setStatusFilter(e.target.value)}
										size="sm"
										className="w-[200px] text-right"
										selectionMode="multiple"
									>
										<SelectItem className="text-right" key={201}>
											تم الاستلام
										</SelectItem>
										<SelectItem className="text-right" key={[200, 301]}>
											تم الارسال
										</SelectItem>
										<SelectItem className="text-right" key={300}>
											فشل الارسال
										</SelectItem>
									</Select>
								</div>
								{/* <Button
									onPress={() => {
										navigate("./log");
									}}
									color="primary"
									startContent={<Archive />}
									isDisabled={!authCtx.currUser}
								>
									عرض السجل
								</Button> */}
							</div>

							<Table
								aria-labelledby="table"
								bottomContent={
									<div className="py-2 px-2 flex justify-between items-center">
										<span className="text-default-400 text-small">
											الاجمالي {total} رسالة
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
											new Set(messages.map((item) => `${item.Id}`))
										);
									} else {
										setSelectedItems(new Set(keys));
									}
								}}
								bottomContentPlacement="outside"
							>
								<TableHeader>
									<TableColumn>م</TableColumn>
									<TableColumn>رقم المستلم</TableColumn>
									<TableColumn>نص الرسالة</TableColumn>
									<TableColumn>عدد الأجزاء</TableColumn>
									<TableColumn>تاريخ الارسال</TableColumn>
									<TableColumn>الحالة</TableColumn>
								</TableHeader>
								<TableBody>
									{messages &&
										messages.map((message) => {
											let chip = "";
											if (message.StatusCode === 201) {
												chip = (
													<Chip color="success" variant="solid">
														تم الاستلام
													</Chip>
												);
											} else if (
												message.StatusCode === 200 ||
												message.StatusCode === 301
											) {
												chip = (
													<Chip color="primary" variant="solid">
														تم الارسال
													</Chip>
												);
											} else {
												chip = (
													<Chip color="danger" variant="solid">
														فشل الارسال
													</Chip>
												);
											}
											const date = new Date(message.SendTime).toLocaleString();
											return (
												<TableRow key={message.Id}>
													<TableCell>{message.Id}</TableCell>
													<TableCell>{message.MessageTo}</TableCell>
													<TableCell>{message.MessageText}</TableCell>
													<TableCell>{message.MessageParts}</TableCell>
													<TableCell>{date}</TableCell>
													<TableCell>{chip}</TableCell>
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

export default SMSLogs;
