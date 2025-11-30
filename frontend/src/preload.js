const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electron", {
	send(channel, data){
		ipcRenderer.send(channel, data);
	},
	statsState(shown){
		ipcRenderer.send("statsState", shown);
	},
	setBackground(color){
		ipcRenderer.send("background", color);
	},
	openWrapped(counters){
		ipcRenderer.send("open Wrapped", counters);
	},
	onFlowState(callback){
		ipcRenderer.on("flowState", (_, data) => callback(data));
	},
	async nextTask(task, tasks){
		return await ipcRenderer.invoke("Identify the next task please", task, tasks);
	},
	async categorise(task){
		return await ipcRenderer.invoke("identify the subject please", task);
	}
});