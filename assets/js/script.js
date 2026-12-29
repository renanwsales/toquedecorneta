// Lista de toques e reprodução. Os dados ficam em sounds.js.
const SVG_NS = 'http://www.w3.org/2000/svg';

let current = null; // { row, audio, frame }

// Desenha a forma de onda como barras verticais centralizadas
function createWave(values, className) {
	const svg = document.createElementNS(SVG_NS, 'svg');
	svg.setAttribute('viewBox', `0 0 ${values.length * 4} 100`);
	svg.setAttribute('preserveAspectRatio', 'none');
	svg.setAttribute('class', className);
	svg.setAttribute('aria-hidden', 'true');
	const path = document.createElementNS(SVG_NS, 'path');
	path.setAttribute('d', values.map((v, i) => `M${i * 4 + 0.5} ${50 - v / 2}h2.5v${v}h-2.5z`).join(''));
	svg.appendChild(path);
	return svg;
}

function formatTime(seconds) {
	const s = Math.round(seconds);
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function createRow(sound) {
	const row = document.createElement('li');
	row.className = 'sound';
	row.id = sound.id;
	row.innerHTML = `
		<button type="button" class="play">
			<span class="icon" aria-hidden="true"></span>
			<span class="name">${sound.label}</span>
			<span class="description">${sound.description}</span>
		</button>
		<div class="wave">
			<input type="range" min="0" max="100" step="0.5" value="0" aria-label="Posição em ${sound.label}">
		</div>
		<span class="time">${formatTime(sound.duration)}</span>`;

	const wave = row.querySelector('.wave');
	const range = row.querySelector('input');
	wave.prepend(createWave(sound.wave, 'base'), createWave(sound.wave, 'played'));

	row.querySelector('.play').addEventListener('click', () => {
		if (current && current.row === row) stop();
		else play(row, sound);
	});
	range.addEventListener('input', () => {
		const target = (range.value / 100) * sound.duration;
		if (!current || current.row !== row) play(row, sound, target);
		else seek(current.audio, target);
	});
	return row;
}

function seek(audio, seconds) {
	if (audio.readyState > 0) audio.currentTime = Math.min(seconds, audio.duration);
	else audio.addEventListener('loadedmetadata', () => seek(audio, seconds), { once: true });
}

function setProgress(row, percent) {
	row.style.setProperty('--played', percent + '%');
	row.querySelector('input').value = percent;
}

function play(row, sound, startAt = 0) {
	stop();
	const audio = new Audio(`assets/sounds/${sound.id}.mp3`);
	const session = { row, audio, frame: 0 };
	current = session;
	row.classList.remove('failed');
	row.classList.add('playing');
	if (startAt) seek(audio, startAt);

	const fail = () => {
		if (current !== session) return; // parado pelo usuário
		stop();
		row.classList.add('failed');
		row.querySelector('.description').textContent = 'Não foi possível tocar. Verifique a conexão e tente de novo.';
	};
	const update = () => {
		if (audio.duration > 0 && !audio.seeking) {
			setProgress(row, (audio.currentTime / audio.duration) * 100);
		}
		session.frame = requestAnimationFrame(update);
	};
	audio.addEventListener('ended', () => { if (current === session) stop(); });
	audio.play().then(() => {
		row.querySelector('.description').textContent = sound.description;
		if (current === session) update();
	}).catch(fail);
}

function stop() {
	if (!current) return;
	const { row, audio, frame } = current;
	current = null;
	cancelAnimationFrame(frame);
	audio.pause();
	row.classList.remove('playing');
	setProgress(row, 0);
}

const list = document.getElementById('list');
for (const group of SOUND_GROUPS) {
	const section = document.createElement('section');
	section.className = 'group';
	section.innerHTML = `<h2>${group.title}</h2><ul></ul>`;
	section.querySelector('ul').append(...group.sounds.map(createRow));
	list.appendChild(section);
}

const march = SOUND_GROUPS.flatMap((g) => g.sounds).find((s) => s.id === 'ordinario_marche');
document.getElementById('hero-wave').appendChild(createWave(march.wave, 'base'));

// Links do guia (index.html#alto) chegam antes de a lista existir
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'center' });
