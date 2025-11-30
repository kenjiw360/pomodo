<div class='mainContainer'>
	<div class='notifications'>
	</div>
	<div class="circle">
		<svg width=400 height=400 viewBox="0 0 400 400" fill=none>
			<circle r=196 cx=200 cy=200 class="background" />
			<circle r=196 cx=200 cy=200 transform="rotate(-90 200 200)" class="filler" stroke-dashoffset="{-392 * Math.PI * time / timeInterval}" />
		</svg>
		<span class="state">{["Flow", "Focused", "Unfocused", "Break", "Paused"][onBreak ? 3 : (paused ? 4 : flowState)]}</span>
		<span onclick={() => paused ? startTimer() : (stopTimer() || counters.pauses++) } class="time">{timeString}</span>
		<span class="activity">{activity}</span>
		<Fa class="pause" icon={paused ? faPlay : faPause} scale=5x />
	</div>
	<div class="list">
		<div class="header">
			<h1>To-Do</h1>
			<input type="text" class="newItem" placeholder="Add item" onkeydown={addItem}>
		</div>
		<div class="items">
			{#each items as item, i}
				<div class="item">
					<a style="display: content" onclick={() => items.splice(i, 1)}><Fa class="trash" icon={faTrash} /></a>
					<span><span class="task" contenteditable="true" onkeydown={e => e.key == "Enter" && e.target.blur()} bind:innerHTML={item[0]}></span> <span class="subject"> - {item[2]}</span></span>
					<span class="duration"><span contenteditable="true" onblur={_ => (!item[1].toString().length || item[1] == "0") && items.splice(i, 1)} onkeydown={e => setTimeSpan(e, i)} bind:innerHTML={item[1]}></span>m</span>
				</div>
			{/each}
		</div>
	</div>
</div>
<div class="sidebar">
	<Badges {counters} {createNotification} />
</div>

<div class="wrapped" onclick={() => window.electron.openWrapped($state.snapshot(counters))}>
	<Fa icon={faWandMagicSparkles} scale="1.3" />
</div>

<div class="stats" style="background: var(--{showStats ? 'black' : 'secondary'})" onclick={() => showStats = !showStats}>
	{#if showStats}
		<Fa icon={faXmark} scale="1.3" />
	{:else}	
		<Fa icon={faChartLine} scale="1.3" />
	{/if}
</div>
<script>
	import { tick } from "svelte";

	import { faChartLine, faXmark, faTrash, faPause, faPlay, faWandMagicSparkles } from "@fortawesome/free-solid-svg-icons";
	import Fa from "svelte-fa";

	import Stats from "$lib/stats.svelte";
	import Badges from "$lib/badges.svelte";

	let colorSchemes = [ // black, white, white2, primary, secondary
		["rgb(25, 30, 40)", "rgb(190, 200, 215)", "rgb(170, 180, 195)", "rgb(70, 95, 135)", "rgb(35, 45, 60)"],    // flow
		["rgb(44, 48, 61)", "rgb(232, 232, 232)", "rgb(212,212,212)", "rgb(168, 199, 250)", "rgb(58, 63, 80)"],    // focused
		["rgb(53, 48, 40)", "rgb(255, 238, 217)", "rgb(235, 218, 197)", "rgb(247, 189, 84)", "rgb(80, 66, 43)"],   // unfocused
		["rgb(55, 45, 45)", "rgb(254, 234, 230)", "rgb(235, 215, 210)", "rgb(252, 171, 160)", "rgb(85, 60, 60)"],  // deprecated
		["rgb(51, 51, 51)", "rgb(232, 232, 232)", "rgb(212,212,212)", "rgb(206, 206, 206)", "rgb(67, 67, 67)"],    // paused
	];

	let concentrationVals = [];
	let flowState = $state(1); // 0: flow, 1: focused, 2: unfocused, 3: deprecated, 4: pause
	let items = $state([]);
	let time = $state(0);
	let timeInterval = $state(0);
	let timeString = $derived(`${Math.floor(time/60)}:${(Math.floor(time % 60)).toString().padStart(2, "0")}`);
	let activity = $derived(items[0]?.[0] || "");
	let paused = $state(true);
	let onBreak = $state(false);
	let timerInterval = $state();
	let showStats = $state(false);
	let showBadges = $state(true);

	let totalFrameCounter = 0;
	let focusFrameCounter = 0;

	// achievements
	let counters = $state({
		totalPomodoros: 0,
		pauses: 0,
		mathMin: 0,
		mathFocusFrames: 0,
		mathFrames: 0,
		scienceMin: 0,
		scienceFocusFrames: 0,
		scienceFrames: 0,
		historyMin: 0,
		historyFocusFrames: 0,
		historyFrames: 0,
		englishMin: 0,
		englishFocusFrames: 0,
		englishFrames: 0,
		unfocusedFrames: 0,
		flowFrames: 0
	});

	function createNotification(notification){
		let notificationElem = document.createElement("span");
		notificationElem.className = "notification";
		notificationElem.innerText = notification;
		document.querySelector("div.notifications").append(notificationElem);
		setTimeout(() => notificationElem.remove(), 5000);
	}

	function setTimeSpan(e, i){
		if((isLetter(e.key) && !e.metaKey) || e.key == "Enter") e.preventDefault();
		if(e.key != "Enter") return;

		e.target.blur();
		window.getSelection().removeAllRanges();
		
		if(items[i]) items[i][1] = Number(e.currentTarget.innerText);

		if(i) return;

		let prevDifferential = timeInterval - time;
		timeInterval = items[0][1]*60;
		time = Math.max(1, timeInterval - prevDifferential);

		if(time == timeInterval){
			totalFrameCounter = 0;
			focusFrameCounter = 0;
		}

		if(paused) startTimer();
	}

	function startTimer(){
		if(!time) return;
		paused = false;

		timerInterval = setInterval(async function (){
			time--;

			if(time > 0) return;

			let item = items.shift();
			console.log("adding time to "+item[2].toLowerCase()+"Min");
			counters[item[2].toLowerCase()+"Min"] += item[1];
			counters[item[2].toLowerCase()+"Frames"] += totalFrameCounter;
			counters[item[2].toLowerCase()+"FocusFrames"] += focusFrameCounter;

			console.log("the efficiency is "+counters[item[2].toLowerCase()+"FocusFrames"]/counters[item[2].toLowerCase()+"Frames"]*100);

			counters.totalPomodoros++;
			
			paused = true;
			clearInterval(timerInterval);
			timerInterval = null;

			let temp = timeInterval;

			timeInterval = 0;
			time = 0;


			if(!items.length) return createNotification("You finished all of your tasks!");

			let flow = (temp > item[1]*60);

			createNotification(flow ? ["That focus felt amazing—keep riding that wave.", "That feeling? That's progress.", "You created momentum—let it carry you forward.", "Flow looks good on you."][Math.round(Math.random()*3)] : ["It's okay that it wasn't fun—you still moved forward.", "Even small progress is still progress.", "You got through it—now you can breathe.", "You earned this pause."][Math.round(Math.random()*3)]);

			let [similar, opposite] = await window.electron.nextTask(item[0], [...items].map(a => a[0]));
			items.unshift(...items.splice(items.findIndex(item => item[0] == (flow ? similar : opposite)), 1));

			totalFrameCounter = 0;
			focusFrameCounter = 0;

			if(flow){
				time = timeInterval = items[0][1]*60;
				

				startTimer();
			}else{
				time = timeInterval = 10;
				onBreak = true;

				let breakTimer = setInterval(function (){
					time--;
					if(time == 0){
						onBreak = false;
						paused = true;
						time = timeInterval = items[0][1]*60;

						createNotification("Your break has ended.");

						clearInterval(breakTimer);
					}
				}, 1000);
			}
		}, 1000);
	}

	function stopTimer(){
		paused = true;
		clearInterval(timerInterval);
		timerInterval = null;

	}

	$effect(function(){
		let index = onBreak ? 3 : (paused ? 4 : flowState);
		window.electron.setBackground(colorSchemes[index][0]);
		document.documentElement.style.setProperty("--black", colorSchemes[index][0]);
		document.documentElement.style.setProperty("--white", colorSchemes[index][1]);
		document.documentElement.style.setProperty("--white2", colorSchemes[index][2]);
		document.documentElement.style.setProperty("--primary", colorSchemes[index][3]);
		document.documentElement.style.setProperty("--secondary", colorSchemes[index][4]);
	});

	$effect(function(){
		window.electron.onFlowState(function (flow){
			concentrationVals.push(flow);

			if(concentrationVals.length > 20) concentrationVals.shift();
			flowState = Math.round(2 * (1 - concentrationVals.reduce((a,b) => a+b, 0) / concentrationVals.length));

			if(paused || onBreak) return;

			totalFrameCounter++;
			if(flowState != 2) focusFrameCounter++;

			let prevDifferential = timeInterval - time;

			if(flowState == 2){
				counters.unfocusedFrames++
				timeInterval -= 0.5/15;
			}else{
				counters.flowFrames++;
				timeInterval += (4 - flowState*3) * 0.5/15;
			}
			time = Math.max(0, timeInterval - prevDifferential);
		});
	});

	$effect(function(){
		window.electron.statsState(showStats);
	});

	async function addItem(e){
		if(e.key != "Enter") return;
		e.preventDefault();

		let value = e.target.value;

		let category = await window.electron.categorise(value);

		items.push([value, 25, category]);
		e.target.value = "";
		
		await tick();
		
		let elem = Array.from(document.querySelectorAll("span.duration > span")).pop();
		
		const range = document.createRange();
		range.selectNodeContents(elem);
		const selection = window.getSelection();
		selection.removeAllRanges();
		selection.addRange(range);
	}

	function isLetter(char) {
		return /^[A-Za-z]$/.test(char);
	}
</script>