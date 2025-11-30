<center class='centered'>
	<span class='subtitle'>pomodo <i>wrapped</i></span>
	<div class='date'><h1 class="purple">{date}</h1></div>
</center>
<style>
	center{
		display: flex;
		flex-direction: column;
	}

	.subtitle{
		opacity: 0;
		font-size: 25px;
		animation: 1s fade-in forwards;
	}

	i{
		opacity: 0;
		font-size: 40px;
		animation: 1s 0.5s fade-in forwards;
	}
	
	@keyframes fade-grow{
		from{
			height: 0;
			opacity: 0;
		}
		to{
			height: 120px;
			opacity: 1;
		}
	}

	.date{
		width: 100vw;
		height: 0;
		opacity: 0;
		animation: 1s 1.25s fade-grow forwards;
	}

	h1{
		margin: 0;
		font-weight: 900;
		font-size: 60px;
	}
</style>
<script>
	let { counters } = $props();
	let date = new Date().toLocaleString("en-us", { month: "long", year: "numeric" });
</script>