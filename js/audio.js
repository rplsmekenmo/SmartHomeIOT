/**
 * Modul Web Audio API untuk bel rumah (Ding-Dong).
 */
(function (ns) {
	let audioCtx = null;

	function getAudioContext() {
		if (!audioCtx) {
			const AudioContext = window.AudioContext || window.webkitAudioContext;
			audioCtx = new AudioContext();
		}
		if (audioCtx.state === "suspended") {
			audioCtx.resume();
		}
		return audioCtx;
	}

	ns.playDoorbellChime = function () {
		if (!ns.state.soundEnabled) return;
		try {
			const ctx = getAudioContext();
			const now = ctx.currentTime;

			// Nada "Ding" (C6)
			const osc1 = ctx.createOscillator();
			const gain1 = ctx.createGain();
			osc1.type = "sine";
			osc1.frequency.setValueAtTime(1046.5, now);
			gain1.gain.setValueAtTime(0.24, now);
			gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
			osc1.connect(gain1);
			gain1.connect(ctx.destination);
			osc1.start(now);
			osc1.stop(now + 0.55);

			// Nada "Dong" (G5)
			const osc2 = ctx.createOscillator();
			const gain2 = ctx.createGain();
			osc2.type = "sine";
			osc2.frequency.setValueAtTime(783.99, now + 0.35);
			gain2.gain.setValueAtTime(0.24, now + 0.35);
			gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.05);
			osc2.connect(gain2);
			gain2.connect(ctx.destination);
			osc2.start(now + 0.35);
			osc2.stop(now + 1.05);
		} catch (e) {
			// Abaikan jika browser memblokir autoplay sebelum interaksi
		}
	};
})(window.AuraHome);
