{#if active}
	<div class="slide">{@render children?.()}</div>
{/if}
<script>
	let { active, children } = $props();
</script>
<style>
	.slide{
		position: fixed;
		top: 0;
		left: 0;
		height: 100vh;
		width: 100vw;
	}
</style>