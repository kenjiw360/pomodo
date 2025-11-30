import axios from 'axios';


const prompt = `You are generating 5 enthusiastic messages for a "Pomodoro Wrapped" month-end summary, similar to Spotify Wrapped's style.

You will be given data in json format: {"totalPomodoros":number,"timeStudying":{"math":time(float),"history":time(float),"science":time(float),"english":time(float)},"studyEfficiency":{"math":efficiencyPercent(float),"history":efficiencyPercent(float),"english":efficiencyPercent(float),"science":efficiencyPercent(float)}}

Generate 5 messages, one for each slide:

SLIDE 1 - Welcome message: Generate a playful, enthusiastic welcome to set the tone. Examples:
"Buckle up, study superstar—your Pomodoro month was legen-wait for it-dary!"
"Get ready to relive your greatest study moments of the month!"

SLIDE 2 - Total pomodoros: Celebrate the total number of pomodoros completed. Examples:
"You cranked out {n} pomodoros like an absolute machine!"
"That's {n} power sessions of pure focus!"

SLIDE 3 - Best subject: Highlight the subject with the most time spent (highest minutes). Use subject-specific puns! Examples:
For math: "You mathed so hard—{minutes} minutes of crunchin digs!"
For science: "With {minutes} minutes in science, you're basically the next Marie Curie!"

SLIDE 4 - Most enjoyed subject: Celebrate the subject with the HIGHEST EFFICIENCY (shows where they were most focused). Examples:
"You were in the zone for {subject} with {efficiency}% efficiency—absolutely UNSTOPPABLE!"
"Your {subject} flow state was legendary at {efficiency}% efficiency!"

SLIDE 5 - User comparison: Based on all their data, compare them to a fun object/thing that represents their study personality. The comparison can only be up to 12 characters. The message can be as long as the others. Be creative! Examples:
"Based on your balanced brilliance, you're basically a swiss army knife—versatile and ready for anything!"
"Your study style screams espresso shot—intense, focused, and powerful!"

You will respond ONLY with valid JSON in this exact format:
{
	"slide1": {"message": "welcome message"},
	"slide2": {"message": "pomodoro count message"},
	"slide3": {"message": "best subject message", "subject": "subject name"},
	"slide4": {"message": "most enjoyed subject message", "subject": "subject name"},
	"slide5": {"message": "comparison message", "comparison": "object/thing name"}
}

Be enthusiastic, over-the-top, but please don't use caps for emphasis! Make it fun and memorable!`;


export default async function generateAllAudio(studyData) {
	const apiKey = process.env.ANTHROPIC_API_KEY;

	try {
		const allSlides = await getAllSlideResponses(apiKey, studyData);
		
		const slide1Audio = await generateSpeech(allSlides.slide1.message, "slide1");
		const slide2Audio = await generateSpeech(allSlides.slide2.message, "slide2");
		const slide3Audio = await generateSpeech(allSlides.slide3.message, "slide3");
		const slide4Audio = await generateSpeech(allSlides.slide4.message, "slide4");
		const slide5Audio = await generateSpeech(allSlides.slide5.message, "slide5");

		const blob1 = new Blob([slide1Audio], { type: "audio/mp3" });
		const blob2 = new Blob([slide2Audio], { type: "audio/mp3" });
		const blob3 = new Blob([slide3Audio], { type: "audio/mp3" });
		const blob4 = new Blob([slide4Audio], { type: "audio/mp3" });
		const blob5 = new Blob([slide5Audio], { type: "audio/mp3" });

		return [
			[allSlides.slide1, window.URL.createObjectURL(blob1)],
			[allSlides.slide2, window.URL.createObjectURL(blob2)],
			[allSlides.slide3, window.URL.createObjectURL(blob3)],
			[allSlides.slide4, window.URL.createObjectURL(blob4)],
			[allSlides.slide5, window.URL.createObjectURL(blob5)]
		];
	} catch (error) {
		console.error('Failed to generate slides:', error);
	}
}

async function getAllSlideResponses(apiKey, studyData) {
	const url = 'https://api.anthropic.com/v1/messages';

	// Prepare the input data
	const inputData = JSON.stringify(studyData);

	try {
		const response = await axios.post(url, {
			model: 'claude-sonnet-4-5-20250929',
			max_tokens: 2048,
			messages: [
				{
					role: 'user',
					content: `${prompt}\n\nINPUT:\n${inputData}`
				}
			]
		}, {
			headers: {
				'x-api-key': apiKey,
				'anthropic-version': '2023-06-01',
				'Content-Type': 'application/json',
				"anthropic-dangerous-direct-browser-access": true
			}
		});

		// Extract the text response
		const textContent = response.data.content[0].text;
		console.log('Response from Claude:', textContent);

		// Parse JSON from response
		try {
			const jsonResponse = JSON.parse(textContent);
			return jsonResponse;
		} catch (parseError) {
			console.log('Raw response:', textContent);
			// Try to extract JSON from markdown code blocks if present
			const jsonMatch = textContent.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
			if (jsonMatch) {
				return JSON.parse(jsonMatch[1]);
			}
			return textContent;
		}
	} catch (error) {
		console.error('Error getting response:', error.response?.data || error.message);
		throw error;
	}
}

// Helper function to find best subject (most time spent)
function findBestSubject(studyData) {
	const subjects = studyData.timeStudying;
	let bestSubject = { subject: '', hours: 0 };

	for (const [subject, hours] of Object.entries(subjects)) {
		if (hours > bestSubject.hours) {
			bestSubject = { subject, hours };
		}
	}

	return bestSubject;
}

// Helper function to find most enjoyed subject (highest efficiency)
function findMostEnjoyedSubject(studyData) {
	const efficiencies = studyData.studyEfficiency;
	let mostEnjoyedSubject = { subject: '', efficiency: 0 };

	for (const [subject, efficiency] of Object.entries(efficiencies)) {
		if (efficiency > mostEnjoyedSubject.efficiency) {
			mostEnjoyedSubject = { subject, efficiency };
		}
	}

	return mostEnjoyedSubject;
}

async function generateSpeech(text, filePath) {
	try{
		let response = await axios.post('https://api.fish.audio/v1/tts', {
			text,
			format: 'mp3',
			model: 's1'
		}, {
			headers: {
				'Authorization': 'Bearer FISH_BEARER',
				'Content-Type': 'application/json'
			},
			responseType: 'arraybuffer',
			timeout: 30000
		})
		return response.data;
	}catch(err){
		if (err.code === 'ECONNABORTED') {
			console.error('❌ Request timed out after 30 seconds');
		} else if (err.response) {
			console.error(`❌ HTTP error! Status: ${err.response.status}`, err.response.data);
		} else if (err.request) {
			console.error('❌ No response received from server. Check your network connection.');
		} else {
			console.error('❌ Error:', err.message);
		}
		return false;
	}
}