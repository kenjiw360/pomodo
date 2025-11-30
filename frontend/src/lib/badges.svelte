<svelte:window onmousemove={({clientX, clientY}) => mouse = [clientX > 860 ? clientX - 240 : clientX, clientY]} />
<h1 class="badge-title">Badges</h1>
<div class="badges">
    {#each badges as badge}
        <div class="badge{badge.locked ? ' locked' : ''}" onmouseenter={() => tip = badge}>
            <Fa icon={badge.icon} class="icon" />
        </div>
    {/each}
    <div class='tooltip' style="top: {mouse[1]}px; left: {mouse[0]}px">
        <span class="title">{tip.title} {#if tip.locked}<Fa icon={faLock} scale={0.8} />{/if}</span>
        <span class="description">{tip.description}</span>
    </div>
</div>
<script>
    import Fa from "svelte-fa";
    import { faCalculator, faFeather, faFlask, faBabyCarriage, faChild, faBrain, faInfinity, faFaceAngry, faGraduationCap, faPause, faWater, faBookOpen, faLock } from "@fortawesome/free-solid-svg-icons";

    let { counters, createNotification } = $props();
    let mouse = $state([0, 0]);
    let tip = $state({title: "", description: "", locked: false});

    let badges = $state([
        {title:"Math Fiend", icon:faCalculator, description:"Completed 1 minute of Math Timers", locked:true}, 
        {title:"History Fanatic", icon:faBookOpen, description:"Completed 1 minute of History Timers", locked:true}, 
        {title:"Anglophile",icon:faFeather,description:"Completed 1 minute of English Timers", locked:true}, 
        {title:"Jimmy Neutron",icon:faFlask, description:"Completed 1 minute of Science Timers", locked:true}, 
        {title:"New Studier",icon:faBabyCarriage,description:"Joined Pomodo",locked:false}, 
        {title:"Experienced Studier",icon:faChild, description:"Spent 4 minutes studying", locked:true}, 
        {title:"Master Studier",icon:faBrain, description:"Spent 50 hours studying", locked:true}, 
        {title:"Master of Knowledge",icon:faInfinity, description:"Spent 100 hours studying",locked:true}, 
        {title:"Unfocused",icon:faFaceAngry, description:"Spent a full minute unfocused", locked:true}, 
        {title:"Focused",icon:faGraduationCap, description: "Spent a full minute in flow state", locked:true}, 
        {title:"Chronic Pauser",icon:faPause, description:"Paused a timer 10 times",locked:true}, 
        {title:"Heavy Flow",icon:faWater, description:"Spent 2 full minutes in flow state",locked:true}
    ]);

    $effect(function (){
        let constant = true;
        if(badges[0].locked && counters.mathMin >= 1) constant = badges[0].locked = false;
        if(badges[1].locked && counters.historyMin >= 1) constant = badges[1].locked = false;
        if(badges[2].locked && counters.englishMin >= 1) constant = badges[2].locked = false;
        if(badges[3].locked && counters.scienceMin >= 1) constant = badges[3].locked = false;

        let totalTime = counters.mathMin+counters.historyMin+counters.englishMin+counters.scienceMin;

        if(badges[5].locked && totalTime >= 4) constant = badges[5].locked = false;
        if(badges[6].locked && totalTime >= 5) constant = badges[6].locked = false;
        if(badges[7].locked && totalTime >= 6) constant = badges[7].locked = false;

        if(badges[8].locked && counters.unfocusedFrames >= 150) constant = badges[8].locked = false;
        if(badges[9].locked && counters.flowFrames >= 150) constant = badges[9].locked = false;
        if(badges[11].locked && counters.flowFrames >= 300) constant = badges[11].locked = false;

        if(badges[10].locked && counters.pauses >= 10) constant = badges[10].locked = false;

        if(!constant) createNotification("You earned a badge.");
    });
</script>