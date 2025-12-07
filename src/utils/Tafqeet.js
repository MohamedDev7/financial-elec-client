var ones = {
	0: "صفر",
	1: "واحد",
	2: "اثنان",
	3: "ثلاثة",
	4: "أربعة",
	5: "خمسة",
	6: "ستة",
	7: "سبعة",
	8: "ثمانية",
	9: "تسعة",
	10: "عشرة",
	11: "أحد عشر",
	12: "اثنى عشر",
};
var tens = {
	1: "عشر",
	2: "عشرون",
	3: "ثلاثون",
	4: "أربعون",
	5: "خمسون",
	6: "ستون",
	7: "سبعون",
	8: "ثمانون",
	9: "تسعون",
};
var hundreds = {
	0: "صفر",
	1: "مائة",
	2: "مئتان",
	3: "ثلاثمائة",
	4: "أربعمائة",
	5: "خمسمائة",
	6: "ستمائة",
	7: "سبعمائة",
	8: "ثمانمائة",
	9: "تسعمائة",
};
var thousands = {
	1: "ألف",
	2: "ألفان",
	39: "آلاف",
	1199: "ألفًا",
};
var millions = {
	1: "مليون",
	2: "مليونان",
	39: "ملايين",
	1199: "مليونًا",
};
var billions = {
	1: "مليار",
	2: "ملياران",
	39: "مليارات",
	1199: "مليارًا",
};
var trillions = {
	1: "تريليون",
	2: "تريليونان",
	39: "تريليونات",
	1199: "تريليونًا",
};

function tafqeet(number) {
	var value = "";
	number = parseInt(number);
	if (
		number.toString().match(/^[0-9]+$/) != null &&
		number.toString().length <= 14
	) {
		switch (number.toString().length) {
			case 1:
			case 2:
				value = oneTen(number);
				break;
			case 3:
				value = hundred(number);
				break;
			case 4:
			case 5:
			case 6:
				value = thousand(number);
				break;
			case 7:
			case 8:
			case 9:
				value = million(number);
				break;
			case 10:
			case 11:
			case 12:
				value = billion(number);
				break;
			case 13:
			case 14:
			case 15:
				value = trillion(number);
				break;
		}
	}
	return value
		.replace(/وصفر/g, "")
		.replace(/وundefined/g, "")
		.replace(/ +(?= )/g, "")
		.replace(/صفر و/g, "")
		.replace(/صفر/g, "")
		.replace(/مئتان أ/, "مائتا أ")
		.replace(/مئتان م/, "مائتا م");
}
function oneTen(number) {
	var value = "صفر";
	if (number <= 12) {
		value = ones[number];
	} else {
		var first = getNth(number, 0, 0);
		var second = getNth(number, 1, 1);
		if (tens[first] == "عشر") {
			value = ones[second] + " " + tens[first];
		} else {
			value = ones[second] + " و" + tens[first];
		}
	}
	return value;
}
function hundred(number) {
	var value = "";
	while (number.toString().length != 3) {
		number = "0" + number;
	}
	var first = getNth(number, 0, 0);
	value = hundreds[first] + " و" + oneTen(parseInt(getNth(number, 1, 2)));
	return value;
}
function thousand(number) {
	return thousandsTrillions(
		thousands["1"],
		thousands["2"],
		thousands["39"],
		thousands["1199"],
		0,
		parseInt(number),
		getNthReverse(number, 4)
	);
}
function million(number) {
	return thousandsTrillions(
		millions["1"],
		millions["2"],
		millions["39"],
		millions["1199"],
		3,
		parseInt(number),
		getNthReverse(number, 7)
	);
}
function billion(number) {
	return thousandsTrillions(
		billions["1"],
		billions["2"],
		billions["39"],
		billions["1199"],
		6,
		parseInt(number),
		getNthReverse(number, 10)
	);
}
function trillion(number) {
	return thousandsTrillions(
		trillions["1"],
		trillions["2"],
		trillions["39"],
		trillions["1199"],
		9,
		parseInt(number),
		getNthReverse(number, 13)
	);
}
function thousandsTrillions(one, two, three, eleven, diff, number, other) {
	other = parseInt(other);
	other = tafqeet(other);
	if (other == "") other = "صفر";
	var value = "";
	number = parseInt(number);
	switch (number.toString().length) {
		case 4 + diff:
			var onesVal = parseInt(getNth(number, 0, 0));
			switch (onesVal) {
				case 1:
					value = one + " و" + other;
					break;
				case 2:
					value = two + " و" + other;
					break;
				default:
					value = oneTen(onesVal) + " " + three + " و" + other;
					break;
			}
			break;
		case 5 + diff:
			var tensVal = parseInt(getNth(number, 0, 1));
			switch (tensVal) {
				case 10:
					value = oneTen(tensVal) + " " + three + " و" + other;
					break;
				default:
					value = oneTen(tensVal) + " " + eleven + " و" + other;
					break;
			}
			break;
		case 6 + diff:
			var hundredsVal = parseInt(getNth(number, 0, 2));
			var twoVal = parseInt(getNth(number, 1, 2));
			var th = twoVal === 0 ? one : eleven;
			value = hundred(hundredsVal) + " " + th + " و" + other;
			break;
	}
	return value;
}
function getNth(number, first, end) {
	var finalNumber = "";
	for (var i = first; i <= end; i++) {
		finalNumber = finalNumber + String(number).charAt(i);
	}
	return finalNumber;
}
function getNthReverse(number, limit) {
	var finalNumber = "",
		x = 1;
	while (x != limit) {
		finalNumber =
			String(number).charAt(number.toString().length - x) + finalNumber;
		x++;
	}
	return finalNumber;
}
// دالة التفقيط مع الريال والفلس
function tafqeetWithCurrency(number) {
	let parts = number.toString().split(/[.,]/);
	let riyal = parts[0] || "0";
	let fils = parts[1] || "0";

	let riyalText = "";
	let filsText = "";

	riyalText = tafqeet(parseInt(riyal));
	if (parseInt(riyal) === 0) riyalText = "";
	fils = fils.length > 2 ? fils.substring(0, 2) : fils.padEnd(2, "0");
	filsText = tafqeet(parseInt(fils));
	if (parseInt(fils) === 0) filsText = "";

	if (riyalText && filsText) {
		return `${riyalText} ريال و${filsText} فلس`;
	} else if (riyalText) {
		return `${riyalText} ريال`;
	} else if (filsText) {
		return `${filsText} فلس`;
	} else {
		return "صفر ريال";
	}
}

export { tafqeetWithCurrency };
export default tafqeet;
