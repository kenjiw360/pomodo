let now = new Date();

const data = {
	"messages":["claudemessage1","claudemessage2","claudemessage3","claudemessage4","claudemessage5"],
	"data":{
		"totalPomodoros":2,
		"totalTimeStudied":27,
		"timeStudying": {
			"math":5,
			"english":3,
			"history":7,
			"science":12
		},
		"studyEfficiency":{
			"math":.8,
			"english":.5,
			"history":.67,
			"science":.94
		},
		"bestSubject":["science",12],
		"faveSubject":["science",.94]
	}
}

export const imageGenerators = [pomo, polaroid];

export async function pomo(inspirational, date, minutes, topSubjects, favoriteSubjects, variation=0){
	let canvas = document.createElement("canvas");
	canvas.width = 850;
	canvas.height = 1100;

	let ctx = canvas.getContext("2d");

	let pomo = document.createElement("img");
	pomo.src = "resources/pomo.png";

	await new Promise(resolve => pomo.addEventListener("load", resolve));

	ctx.fillStyle = "#F2E2C4";
	ctx.fillRect(0, 0, 850, 1100);

	ctx.fillStyle = "#F2B705";
	ctx.fillRect(450, 0, 400, 1100);

	ctx.fillStyle = "#0477BF";
	ctx.beginPath();
	ctx.arc(100, 100, 75, 0, 2 * Math.PI);
	ctx.fill();

	ctx.beginPath();
	ctx.arc(675, 175, 150, 0, -0.5 * Math.PI, true);
	ctx.lineTo(675, 175);
	ctx.fill();

	ctx.fillRect(200, 25, 475, 150);
	ctx.fillRect(675, 175, 150, 925);

	ctx.fillStyle = "#A6290D";
	ctx.beginPath();
	ctx.arc(100, 275, 75, 0, 2 * Math.PI);
	ctx.fill();

	ctx.beginPath();
	ctx.arc(500, 350, 150, 0, -0.5 * Math.PI, true);
	ctx.lineTo(500, 350);
	ctx.fill();

	ctx.fillRect(200, 200, 300, 150);
	ctx.fillRect(500, 350, 150, 925);

	ctx.drawImage(pomo, 25, 845, 397, 230);

	ctx.fillStyle = "#261D11";

	ctx.font = "60px Heathergreen";
	ctx.fillText("Top Subjects", 25, 455);
	ctx.fillText("Fave Subjects", 250, 455);

	ctx.font = "80px Heathergreen";
	for (let [i, subject] of topSubjects.entries()){
		ctx.fillText(`${i + 1}  ${subject}\n`, 25, 540 + i * 82);
	}
	for (let [i, subject] of favoriteSubjects.entries()){
		ctx.fillText(`${i + 1}  ${subject}\n`, 250, 540 + i * 82);
	}

	ctx.fillStyle = "#F2E2C4";
	ctx.font = "120px Heathergreen";
	ctx.fillText(inspirational, 230, 140);

	ctx.rotate(-Math.PI / 2);

	ctx.font = "100px Inter";
	ctx.fillText(`${minutes.toLocaleString()} minutes`, -1075, 785);
	ctx.fillText(date.toLocaleDateString("en-us", {
		month: "long",
		year: "numeric"
	}), -1075, 610);

	return await new Promise(resolve => canvas.toBlob(resolve));
}


export async function polaroid(inspirational, date, minutes, topSubjects, favoriteSubjects, variation=0){
	let canvas = document.createElement("canvas");
	canvas.width = 850;
	canvas.height = 1100;

	let ctx = canvas.getContext("2d");

	let oaklandBridge = document.createElement("img");
	oaklandBridge.src = "resources/oakland-bridge.jpg";

	let palace = document.createElement("img");
	palace.src = "resources/palace.jpg";

	let sather = document.createElement("img");
	sather.src = "resources/sather.jpg";

	let sticker = document.createElement("img");
	sticker.src = "resources/sticker.png";

	await new Promise(resolve => oaklandBridge.addEventListener("load", resolve));
	await new Promise(resolve => palace.addEventListener("load", resolve));
	await new Promise(resolve => sather.addEventListener("load", resolve));
	await new Promise(resolve => sticker.addEventListener("load", resolve));

	// Framing the Polaroid
	ctx.fillStyle = "white";
	ctx.fillRect(0, 0, 850, 1100);

	ctx.fillStyle = "black";
	ctx.font = "100px 'SF Pro'";
	ctx.letterSpacing = "-9px";
	ctx.fillText("pomodo", 40, 985);

	ctx.font = "100 65px SF Pro";
	ctx.letterSpacing = "11px";
	ctx.fillText("wrapped", 45, 1040);

	ctx.font = "400 70px LazyDog";
	ctx.letterSpacing = "0px";
	ctx.fillText(date.toLocaleDateString("en-us", {
		month: "2-digit",
		year: "numeric"
	}), 500, 1010);

	switch(variation){
		case (0): ctx.drawImage(oaklandBridge, 50, 0, 634, 700, 40, 40, 770, 850); break;
		case (1): ctx.drawImage(palace, 320, 0, 408, 450, 40, 40, 770, 850); break;
		case (2): ctx.drawImage(sather, 0, 0, 400, 442, 40, 40, 770, 850); break;
	}

	// Actually filling stuff in
	ctx.fillStyle = "white";
	ctx.font = "30px Inter";
	ctx.fillText("Minutes Studied", 65, 780);

	ctx.font = "900 80px SF Pro";
	ctx.fillText(minutes.toLocaleString(), 65, 850);

	ctx.font = "90px Georgia";
	ctx.fillText(inspirational, 80, 160);

	ctx.font = "30px Inter";
	ctx.fillText("Top Subjects", 80, 220);

	ctx.font = "Bold 35px Inter";
	for (let [i, subject] of topSubjects.entries()){
		ctx.fillText(`${i + 1}  ${subject}\n`, 80, 270 + i * 45);
	}

	ctx.font = "30px Inter";
	ctx.fillText("Fave Subjects", 320, 220);

	ctx.font = "Bold 35px Inter";
	for (let [i, subject] of favoriteSubjects.entries()){
		ctx.fillText(`${i + 1}  ${subject}\n`, 320, 270 + i * 45);
	}

	// CalHacks sticker
	ctx.rotate(Math.PI / 20);
	ctx.shadowColor = "black";
	ctx.shadowBlur = "10";
	ctx.drawImage(sticker, 700, 570, 250, 250);

	console.log("load blob")
	return await new Promise(resolve => canvas.toBlob(resolve));
}