// Lista de toques e reprodução. Os dados ficam em sounds.js.
let current = null; // { row, audio }

// Desenha a forma de onda como barras verticais centralizadas
function waveSvg(values, className) {
	const bars = values.map((v, i) => `M${i * 4 + 0.5} ${50 - v / 2}h2.5v${v}h-2.5z`).join('');
	return `<svg class="${className}" viewBox="0 0 ${values.length * 4} 100" preserveAspectRatio="none" aria-hidden="true"><path d="${bars}"/></svg>`;
}

function setProgress(row, percent) {
	row.style.setProperty('--played', percent + '%');
	row.querySelector('input').value = percent;
}

function createRow(sound) {
	const row = document.createElement('div');
	row.className = 'sound';
	row.id = sound.id;
	row.innerHTML = `
		<button type="button" class="sound-button">
			<span class="name">${sound.label}</span>
			<span class="wave">${waveSvg(sound.wave, 'base')}${waveSvg(sound.wave, 'played')}</span>
		</button>
		<input type="range" class="progress" min="0" max="100" step="0.1" value="0" aria-label="Posição em ${sound.label}">
		<p class="error" role="alert" hidden>Não foi possível tocar. Verifique a internet e tente de novo.</p>`;

	row.querySelector('button').addEventListener('click', () => {
		if (current && current.row === row) stop();
		else play(row, sound);
	});
	row.querySelector('input').addEventListener('input', (e) => {
		if (!current || !(current.audio.duration > 0)) return;
		current.audio.currentTime = (e.target.value / 100) * current.audio.duration;
	});
	return row;
}

function play(row, sound) {
	stop();
	const audio = new Audio(`assets/sounds/${sound.id}.mp3`);
	const session = { row, audio };
	current = session;
	row.querySelector('.error').hidden = true;
	row.classList.add('active');

	const update = () => {
		if (current !== session) return;
		if (audio.duration > 0 && !audio.seeking) {
			setProgress(row, (audio.currentTime / audio.duration) * 100);
		}
		requestAnimationFrame(update);
	};
	audio.addEventListener('ended', () => { if (current === session) stop(); });
	audio.play().then(update).catch(() => {
		if (current !== session) return; // parado pelo usuário
		stop();
		row.querySelector('.error').hidden = false;
	});
}

function stop() {
	if (!current) return;
	current.audio.pause();
	current.row.classList.remove('active');
	setProgress(current.row, 0);
	current = null;
}

function createGroup(group) {
	const section = document.createElement('section');
	section.innerHTML = `<h2>${group.title}</h2><div class="list"></div>`;
	section.querySelector('.list').append(...group.sounds.map(createRow));
	return section;
}

// Só a página inicial tem a lista; o treino usa createRow no resultado
document.getElementById('groups')?.append(...SOUND_GROUPS.map(createGroup));

// Links do guia (index.html#alto) chegam antes de a lista existir
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
