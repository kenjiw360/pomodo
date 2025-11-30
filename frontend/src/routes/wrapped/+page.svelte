<svelte:window {onkeyup}></svelte:window>
{#if !loaded}
	<span class='spinner'><Fa icon={faCircleNotch} size=3x /></span>
{/if}
{#if loaded}
	{#each slides as SlideI, i}
		<Slide active={activeSlide == i}>
			<SlideI {counters} {...audio[i]?.[0]} />
		</Slide>
	{/each}
{/if}
<audio bind:this={audioElem}></audio>
<style>
	@keyframes spin{
		from{
			transform: translate(-50%, -50%) rotateZ(0deg);
		}
		to{
			transform: translate(-50%, -50%) rotateZ(360deg);
		}
	}

	.spinner{
		position: absolute;
		top: 50%;
		left: 50%;
		animation: spin 1.5s infinite;
		color: white;
	}
</style>
<script>
	import Fa from "svelte-fa";
	import { faCircleNotch } from "@fortawesome/free-solid-svg-icons";
	import { page } from '$app/state';
	import generateAllAudio from "$lib/wrappedAudio";
	import Slide from "$lib/slide.svelte";

	import Slide1 from "./slide1.svelte";
	import Slide2 from "./slide2.svelte";
    import Slide3 from "./slide3.svelte";
    import Slide4 from "./slide4.svelte";
    import Slide5 from "./slide5.svelte";

	let loaded = $state(false);
	let counters = JSON.parse(page.url.searchParams.get("counters"));
	let slides = [Slide1, Slide2, Slide3, Slide4, Slide5];
	let activeSlide = $state(0);
	let audioElem = $state(null);
	let audio = $state([]);

	console.log(counters);
	
	function onkeyup(e){
		if(!loaded) return;
		switch(e.key){
			case(" "): activeSlide++; break;
			case("ArrowRight"): activeSlide++; break;
			case("ArrowDown"): activeSlide++; break;
			case("ArrowLeft"): activeSlide--; break;
			case("ArrowUp"): activeSlide--; break;
		}

		if(activeSlide < 0) activeSlide = 0;
		if(activeSlide > slides.length - 1) activeSlide = slides.length - 1;

		audioElem.pause();
		audioElem.src = audio?.[activeSlide]?.[1];
		audioElem.currentTime = 0;
		audioElem.play();
	}

	$effect(async function(){
		let studyData = {
			totalPomodoros: counters.totalPomodoros,
			timeStudying: {
				math: counters.mathMin,
				history: counters.historyMin,
				science: counters.scienceMin,
				english: counters.englishMin
			},
			studyEfficiency: {
				math: counters.mathFocusFrames / counters.mathFrames | 0,
				history: counters.historyFocusFrames / counters.historyFrames | 0,
				english: counters.englishFocusFrames / counters.englishFrames | 0,
				science: counters.scienceFocusFrames / counters.scienceFrames | 0
			}
		};
		audio = await generateAllAudio(studyData);
		loaded = true;
		audioElem.src = audio?.[0]?.[1];
		audioElem.play();
	})
</script>