const { app, BrowserWindow, net, ipcMain } = require("electron");
const { default: electronServe } = require("electron-serve");
const embeddings = require("@themaximalist/embeddings.js").default;

const path = require("path");

const dev = !app.isPackaged;
const serveMain = electronServe({ directory: "." });
const serveWrap = electronServe({ directory: ".", file: "wrapped", scheme: "wrapped" });
var mainWindow;
var wrappedWindow;

function cosineSimilarity(a, b){
	let dot = 0;
	let magA = 0;
	let magB = 0;

	for(let i = 0; i < a.length; i++){
		dot += a[i] * b[i];
		magA += a[i] * a[i];
		magB += b[i] * b[i];
	}

	return dot / Math.sqrt(magB * magA);
}

function createWindow() {
	mainWindow = new BrowserWindow({
		title: "Pomodo",
		backgroundColor: "#333333",
		width: 500,
		minWidth: 500,
		maxWidth: 500,
		minHeight: 700,
		height: 800,
		webPreferences: {
			preload: path.join(__dirname, "preload.js"),
			devTools: dev
		}
	});

	if(dev) mainWindow.loadURL("http://localhost:5173")
	else serveMain(mainWindow);
}

app.whenReady().then(async function(){
	const subjectEmbeddings = {
		"Math": await embeddings("Math"),
		"Science": await embeddings("Science"),
		"English": await embeddings("English"),
		"History": await embeddings("History")
	};

	ipcMain.on("statsState", function(_, shown){
		mainWindow?.setMinimumSize(shown ? 1100 : 500, 700);
		mainWindow?.setMaximumSize(shown ? 1100 : 500, 2147483647);
		mainWindow?.setSize(shown ? 1100 : 500, mainWindow.getSize()[1], true);
	});

	ipcMain.on("background", function(_, color){
		mainWindow?.setBackgroundColor(color);
	});

	ipcMain.on("open Wrapped", function(_, counters){
		wrappedWindow = new BrowserWindow({
			title: "Pomodo Wrapped",
			frame: false,
			transparent: true,
			resizable: false,
			vibrancy: "under-window",
			width: 800,
			height: 600,
			center: true,
			webPreferences: {
				webSecurity: false
			}
		});

		if(dev) wrappedWindow.loadURL(`http://localhost:5173/wrapped?counters=${JSON.stringify(counters)}`)
		else serveWrap(wrappedWindow, { counters });
	});

	ipcMain.handle("identify the subject please", async function(_, string){
		let mostSimilar = -1;
		let similar = "";

		let result = await embeddings(string);

		let keys = Object.keys(subjectEmbeddings);

		for(let i = 0; i < keys.length; i++){
			let similarity = cosineSimilarity(result, subjectEmbeddings[keys[i]]);

			if(similarity < mostSimilar) continue;

			similar = keys[i];
			mostSimilar = similarity;
		}

		return similar;
	});

	ipcMain.handle("Identify the next task please", async function(_, task, tasks){
		let mostSimilar = -1;
		let mostOpposite = 2;
		let similar = "";
		let opposite = "";

		let taskEmb = await embeddings(task);

		for(let i = 0; i < tasks.length; i++){
			let similarity = cosineSimilarity(taskEmb, await embeddings(tasks[i]));

			if(similarity > mostSimilar){
				similar = tasks[i];
				mostSimilar = similarity;
			}

			if(similarity < mostOpposite){
				opposite = tasks[i];
				mostOpposite = similarity;
			}
		}

		return [similar, opposite];
	});

	net.fetch("http://127.0.0.1:5000")
	.then(function(response){
		if(response.ok) return response.body.getReader();
	})
	.then(async function(stream){
		while(true){
			let { done, value } = await stream.read();
			let concentration = new DataView(value.buffer).getFloat32();
			if(mainWindow) mainWindow.webContents.send("flowState", concentration);
			if(done) break;
		}
	})
	.catch(error => {
		console.error('Error fetching stream:', error);
	});

	createWindow();

	app.on("activate", function(){
		if(BrowserWindow.getAllWindows().length === 0) createWindow();
	});
});

app.on("window-all-closed", function(){
	if(process.platform != "darwin") app.quit();
});