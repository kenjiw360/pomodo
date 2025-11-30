<img class="centered" {src}>
<style>
	img{
		max-height: 90vh;
		max-width: 90vw;
	}
</style>
<script>
	import { imageGenerators, polaroid } from "$lib/generators";

	let { counters, comparison } = $props();
	let src = $state(undefined);
	
	$effect(generateImage);
	setTimeout(generateImage, 100);
	
	async function generateImage(){
		let subjects = ["English", "Math", "History", "Science"]
		let totalMinutes = subjects.reduce((a, b) => a + counters[b.toLowerCase()+"Min"], 0);
		let bestSubjects = subjects.sort((a, b) => counters[b.toLowerCase()+"Min"] - counters[a.toLowerCase()+"Min"]);
		let faveSubjects = subjects.map(function(a){
			let returnThis = [a, counters[a.toLowerCase()+"FocusFrames"] / counters[a.toLowerCase()+"Frames"]];
			if(isNaN(returnThis[1])) returnThis[1] = 0;
			return returnThis;
		}).sort((a, b) => b[1] - a[1]).map(a => a[0]);
		let blob = await imageGenerators[Math.floor(Math.random() * imageGenerators.length)](comparison, new Date(), totalMinutes, bestSubjects, faveSubjects, Math.floor(3 * Math.random()));
		src = URL.createObjectURL(blob);
	}
</script>