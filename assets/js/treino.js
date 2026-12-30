// Modo treino: ouvir um toque e escolher o nome. Usa sounds.js e script.js.
const QUIZ_SIZE = 10; // perguntas ao treinar todos os toques
const ALL_SOUNDS = SOUND_GROUPS.flatMap((group) => group.sounds);
const quizBox = document.getElementById('treino');

let quizAudio = null;

function shuffle(items) {
	const copy = [...items];
	for (let i = copy.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy;
}

// Num grupo, cada toque cai duas vezes, sem repetir o mesmo em seguida
function pickQuestions(sounds) {
	if (sounds === ALL_SOUNDS) return shuffle(sounds).slice(0, QUIZ_SIZE);
	const first = shuffle(sounds);
	let second = shuffle(sounds);
	while (second[0] === first[first.length - 1]) second = shuffle(sounds);
	return [...first, ...second];
}

// A certa e mais três, de preferência do mesmo grupo que está sendo treinado
function pickOptions(answer, sounds) {
	const same = shuffle(sounds.filter((s) => s !== answer));
	const others = shuffle(ALL_SOUNDS.filter((s) => !sounds.includes(s)));
	return shuffle([answer, ...[...same, ...others].slice(0, 3)]);
}

function stopQuizAudio() {
	if (quizAudio) quizAudio.pause();
	quizAudio = null;
}

// Troca de tela e leva o foco (e o leitor de tela) para o título dela
function show(html) {
	stop();
	stopQuizAudio();
	quizBox.innerHTML = html;
	const title = quizBox.querySelector('h2');
	title.tabIndex = -1;
	title.focus({ preventScroll: true });
	scrollTo(0, 0);
}

function showStart() {
	show(`
		<h2>O que você quer treinar?</h2>
		<p>Ouça o toque e escolha o nome certo.</p>
		<div class="list">
			<button type="button" class="action">Todos os toques</button>
			${SOUND_GROUPS.map((g) => `<button type="button" class="option">${g.title}</button>`).join('')}
		</div>`);
	quizBox.querySelector('.action').addEventListener('click', () => startQuiz(ALL_SOUNDS));
	quizBox.querySelectorAll('.option').forEach((button, i) => {
		button.addEventListener('click', () => startQuiz(SOUND_GROUPS[i].sounds));
	});
}

function startQuiz(sounds) {
	showQuestion({ sounds, questions: pickQuestions(sounds), index: 0, missed: [] });
}

function showQuestion(quiz) {
	const answer = quiz.questions[quiz.index];
	const options = pickOptions(answer, quiz.sounds);
	const isLast = quiz.index === quiz.questions.length - 1;

	show(`
		<h2>Toque ${quiz.index + 1} de ${quiz.questions.length}</h2>
		<button type="button" class="listen">Ouvir de novo</button>
		<div class="list">
			${options.map((s) => `<button type="button" class="option">${s.label}</button>`).join('')}
		</div>
		<p class="feedback" role="status"></p>
		<button type="button" class="action" hidden>${isLast ? 'Ver resultado' : 'Próximo toque'}</button>`);

	const feedback = quizBox.querySelector('.feedback');
	const next = quizBox.querySelector('.action');
	const buttons = [...quizBox.querySelectorAll('.option')];

	const listen = () => {
		stopQuizAudio();
		const audio = new Audio(`assets/sounds/${answer.id}.mp3`);
		quizAudio = audio;
		audio.play().catch(() => {
			if (quizAudio === audio) feedback.textContent = 'Não foi possível tocar. Verifique a internet e aperte "Ouvir de novo".';
		});
	};
	quizBox.querySelector('.listen').addEventListener('click', listen);

	buttons.forEach((button, i) => button.addEventListener('click', () => {
		const correct = options[i] === answer;
		buttons.forEach((b) => { b.disabled = true; });
		buttons[options.indexOf(answer)].classList.add('right');
		if (!correct) {
			button.classList.add('wrong');
			if (!quiz.missed.includes(answer)) quiz.missed.push(answer);
			quiz.errors = (quiz.errors || 0) + 1;
		}
		feedback.textContent = correct ? 'Certo!' : `Errado. Era ${answer.label}.`;
		next.hidden = false;
		next.focus({ preventScroll: true });
		next.scrollIntoView({ block: 'nearest' });
	}));

	next.addEventListener('click', () => {
		if (isLast) showResult(quiz);
		else showQuestion({ ...quiz, index: quiz.index + 1 });
	});
	listen();
}

function showResult(quiz) {
	const total = quiz.questions.length;
	const hits = total - (quiz.errors || 0);
	show(`
		<h2 class="score">${hits} de ${total}</h2>
		<p class="feedback">${quiz.missed.length ? 'Ouça de novo os que você errou:' : 'Você acertou todos!'}</p>
		<div class="list missed"></div>
		<button type="button" class="action">Treinar de novo</button>
		<button type="button" class="option">Escolher outro grupo</button>`);
	quizBox.querySelector('.missed').append(...quiz.missed.map(createRow));
	quizBox.querySelector('.action').addEventListener('click', () => startQuiz(quiz.sounds));
	quizBox.querySelector('.option').addEventListener('click', showStart);
}

showStart();
