import { useEffect, useState } from "react";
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
	Tooltip,
	Autocomplete,
	AutocompleteItem,
	RadioGroup,
	Radio,
} from "@heroui/react";
import { Trash, X, Save } from "@mynaui/icons-react";
import { useMutation, useQuery } from "react-query";
import { addReceive, getAllDuesLists } from "../../api/serverApi";
import { toast } from "react-toastify";
import Row from "../../UI/row/Row";
import TopBar from "../../components/TopBar/TopBar";
import useNavigateWithQuery from "@/hooks/useNavigateWithQuery";

const ReceiveFormPage = () => {
	//hooks
	const navigate = useNavigateWithQuery();
	//states
	const [from, setFrom] = useState("");
	const [added, setAdded] = useState([]);
	const [duesLists, setDuesLists] = useState([]);
	const [addedCount, setAddedCount] = useState("");
	const [type, setType] = useState("نقدي");
	const [checkNumber, setCheckNumber] = useState("");
	const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
	const [amount, setAmount] = useState(0);
	const [tax, setTax] = useState(0);
	const [netAmount, setNetAmount] = useState(0);

	//queries
	useQuery({
		// queryKey: ["duesLists", 0, 0, "تمت المراجعة"],
		queryKey: ["duesLists", 0, 0, "تمت المراجعة", "", "", "", ""],
		queryFn: getAllDuesLists,
		select: (res) => {
			return res.data.duesLists;
		},
		onSuccess: (data) => {
			setDuesLists(data);
		},
	});

	const addMutation = useMutation({
		mutationFn: addReceive,
		onSuccess: () => {
			toast.success("تم قبض المبلغ بنجاح", {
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
	//functions
	useEffect(() => {
		let total = 0;
		let tax = 0;
		let net_amount = 0;
		const updatedDuesLists = duesLists.map((duesList) => {
			const match = added.find(
				(addedDuesList) => +addedDuesList.dueList_id === +duesList.id
			);
			if (match) return { ...duesList, disabled: true };
			return { ...duesList, disabled: false };
		});
		added.forEach((el) => {
			total = total + +el.amount;
			tax = tax + +el.tax;
			net_amount = net_amount + +el.net_amount;
		});
		setAmount(total);
		setTax(tax);
		setNetAmount(net_amount);
		setDuesLists(updatedDuesLists);
	}, [added]);
	const submitHandler = (e) => {
		e.preventDefault();

		addMutation.mutate({
			from,
			date,
			type,
			added,
			amount,
			tax,
			net_amount: netAmount,
			checkNumber: checkNumber ? checkNumber : null,
		});
	};
	const addHandler = () => {
		setAdded((prev) => [
			...prev,
			{
				id: addedCount + 1,
				dueList_id: "",
				amount: 0,
				tax: 0,
				net_amount: 0,
				title: "",
			},
		]);
		setAddedCount((prev) => prev + 1);
	};
	const dueListIdChangeHandler = (dueList_id, fieldId) => {
		const updated = added.map((el) => {
			if (el.id === fieldId) {
				const match = duesLists.find((el) => el.id === +dueList_id);
				return {
					...el,
					dueList_id,
					amount: match.amount,
					tax: match.tax,
					title: match.title,
					net_amount: match.net_amount,
				};
			}
			return el;
		});

		setAdded(updated);
	};
	// effects

	return (
		<div className="w-full h-full overflow-auto">
			<form onSubmit={submitHandler}>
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
								isDisabled={addMutation.isLoading}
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
							بيانات القبض
						</CardHeader>
						<CardBody>
							<Row flex={[2, 2, 1, 2]}>
								<Input
									value={from}
									onChange={(e) => setFrom(e.target.value)}
									label="جهة التسليم"
									size="sm"
									isRequired
								/>

								<RadioGroup
									orientation="horizontal"
									value={type}
									isRequired
									label="نوع القبض"
									className="text-right"
									onChange={(e) => {
										setType(e.target.value);
										setCheckNumber("");
									}}
								>
									<Radio value="نقدي">نقدي</Radio>
									<Radio value="شيك">شيك</Radio>
								</RadioGroup>
								{type === "شيك" && (
									<Input
										size="sm"
										isRequired
										label="رقم الشيك"
										value={checkNumber}
										onChange={(e) => setCheckNumber(e.target.value)}
									/>
								)}
							</Row>
							<Row flex={[1.3, 1, 2, 4]}>
								<Input
									type="date"
									label="التاريخ"
									value={date}
									isRequired
									size="sm"
									onChange={(e) => setDate(e.target.value)}
								/>

								<div className="flex h-12 "></div>

								<></>
							</Row>
						</CardBody>
					</Card>
					{duesLists && (
						<Card>
							<CardHeader className="bg-primary text-default-50 font-bold text-medium">
								الكشوفات
							</CardHeader>
							<CardBody>
								<Table aria-labelledby="table">
									<TableHeader>
										<TableColumn>الكشف</TableColumn>
										<TableColumn>المبلغ</TableColumn>
										<TableColumn>الضريبة</TableColumn>
										<TableColumn>صافي المبلغ</TableColumn>
										<TableColumn></TableColumn>
									</TableHeader>
									<TableBody>
										{added &&
											added.map((item) => {
												const currentRow = added.find(
													(el) => el.id === item.id
												);

												return (
													<TableRow key={item.id}>
														<TableCell>
															<Autocomplete
																className="max-w-xs "
																label="الكشف"
																onSelectionChange={(dueList_id) => {
																	dueListIdChangeHandler(dueList_id, item.id);
																}}
																size="sm"
																value={
																	currentRow?.dueList_id === null
																		? null
																		: currentRow
																}
																isClearable={false}
															>
																{duesLists.map((el) => (
																	<AutocompleteItem
																		key={el.id}
																		dir="rtl"
																		className="text-right"
																		isDisabled={el.disabled}
																	>
																		{`${el.id} - ${el.title}`}
																	</AutocompleteItem>
																))}
															</Autocomplete>
														</TableCell>

														<TableCell>{item.amount}</TableCell>
														<TableCell>{item.tax}</TableCell>
														<TableCell>{item.net_amount}</TableCell>
														<TableCell>
															<Tooltip content="حذف" placement="top">
																<Button
																	isIconOnly
																	variant="flat"
																	className="bg-danger text-white"
																	onPress={() =>
																		setAdded((prev) =>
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
										{added.length > 0 && (
											<TableRow>
												<TableCell className=" font-bold text-large">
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
									<Button appearance="primary" onClick={addHandler}>
										إضافة
									</Button>
								</Row>
							</CardBody>
						</Card>
					)}
				</div>
			</form>
		</div>
	);
};

export default ReceiveFormPage;
