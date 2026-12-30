// Escolha do visitante sobre anúncios. Nada do AdSense carrega antes dela.
(function () {
	const KEY = 'adConsent'; // 'personalized' ou 'basic'

	function read() {
		try { return localStorage.getItem(KEY); } catch (_) { return null; }
	}
	function save(value) {
		try { localStorage.setItem(KEY, value); } catch (_) { /* navegação privada */ }
	}

	function openBanner() {
		if (document.getElementById('consent')) return;
		const previous = read();
		const banner = document.createElement('section');
		banner.id = 'consent';
		banner.setAttribute('aria-label', 'Preferências de anúncios');
		banner.innerHTML = `
			<p>Os anúncios mantêm este site gratuito. O Google pode usar cookies para personalizá-los? <a href="/privacy.html">Saiba mais</a></p>
			<div>
				<button type="button" data-choice="basic">Não personalizar</button>
				<button type="button" data-choice="personalized">Permitir</button>
			</div>`;
		banner.addEventListener('click', (e) => {
			const choice = e.target.dataset.choice;
			if (!choice) return;
			save(choice);
			banner.remove();
			if (!previous) loadAds(choice === 'personalized');
			else if (previous !== choice) location.reload();
		});
		document.body.appendChild(banner);
	}

	document.querySelectorAll('[data-open-consent]').forEach((b) => b.addEventListener('click', openBanner));

	const choice = read();
	if (choice) loadAds(choice === 'personalized');
	else if (document.body.hasAttribute('data-ads')) openBanner();
})();
