// Google AdSense. Chamado por cookie-consent.js depois da escolha do visitante.
// Só carrega em páginas com <body data-ads>.
// Bloco sem código em config.js (slots) continua oculto; os anúncios
// automáticos ativados no painel do AdSense funcionam mesmo assim.
function loadAds(personalized) {
	if (!document.body.hasAttribute('data-ads')) return;

	// No computador de desenvolvimento, mostra só a posição dos anúncios
	const isLocal = ['localhost', '127.0.0.1', ''].includes(location.hostname);
	const queue = (window.adsbygoogle = window.adsbygoogle || []);
	queue.requestNonPersonalizedAds = personalized ? 0 : 1;

	document.querySelectorAll('[data-ad]').forEach((box) => {
		const slot = AD_SENSE_CONFIG.slots[box.dataset.ad];
		if (!slot && !isLocal) return;
		box.hidden = false;
		box.innerHTML = '<p>Publicidade</p>';
		if (isLocal) {
			box.insertAdjacentHTML('beforeend', `<div class="ad-placeholder">Bloco "${box.dataset.ad}"${slot ? '' : ': falta o código em config.js'}</div>`);
			return;
		}
		const ad = document.createElement('ins');
		ad.className = 'adsbygoogle';
		ad.style.display = 'block';
		ad.dataset.adClient = getAdSenseClientId();
		ad.dataset.adSlot = slot;
		ad.dataset.adFormat = 'auto';
		ad.dataset.fullWidthResponsive = 'true';
		box.appendChild(ad);
		queue.push({});
	});

	if (isLocal) return;
	const script = document.createElement('script');
	script.async = true;
	script.crossOrigin = 'anonymous';
	script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + getAdSenseClientId();
	document.head.appendChild(script);
}
