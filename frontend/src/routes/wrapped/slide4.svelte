<center class='centered'>
	<h1>You enjoyed <span class="green">{max[0]}</span> the most, with an average of <span class='purple'>{parseInt(max[1] * 100)}%</span> efficiency</h1>
</center>
<style>
</style>
<script>
	let { counters } = $props();
	let subjects = ["English", "Math", "History", "Science"].map(function (a){
		let returnThis = [a, counters[a.toLowerCase()+"FocusFrames"] / counters[a.toLowerCase()+"Frames"]];
		if(isNaN(returnThis[1])) returnThis[1] = 0;
		return returnThis;
	});
	let max = subjects.sort((a, b) => b[1] - a[1])[0];
</script>