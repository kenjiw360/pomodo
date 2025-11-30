<center class='centered'>
	<h1>You've been dedicated to <span class="green">{max}</span>, with <span class='purple'>{counters[max.toLowerCase()+"Min"]}</span> minutes this month.</h1>
</center>
<style>
</style>
<script>
	let { counters } = $props();
	let subjects = ["English", "Math", "History", "Science"];
	let max = subjects.reduce((a, b) => counters[a.toLowerCase()+"Min"] > counters[b.toLowerCase()+"Min"] ? a : b, "English");
</script>