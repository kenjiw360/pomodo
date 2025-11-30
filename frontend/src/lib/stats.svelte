<div id="wrapped">
    <h1>You Studied { timeStudied } hours</h1>
    <h2>Top Subjects By: </h2>
    <h3>Time Studying: </h3>
    <ol>
        {#each subjects.sort((a,b)=>a.timeStudied-b.timeStudied) as subject}
            <li>{ subjects.indexOf(subject) }. { subject.name } - {subject.timeStudied}</li>
        {/each}
    </ol>
    <ol>
        {#each subjects.sort((a,b)=>a.studyEfficiency - b.studyEfficiency) as subject}
            <li>{ subjects.indexOf(subject) }. { subject.name } - { subject.studyEfficiency * 100 }%</li>
        {/each}
    </ol>
    <button id="share"></button>
</div>

<script>

let subjects = $state([{name:"Math",timeStudied:20.3,studyEfficiency:.94}])
let timeStudied = $state(42);
</script>