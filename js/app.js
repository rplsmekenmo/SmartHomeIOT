/**
 * Modul pengendali interaksi pengguna dan inisialisasi aplikasi.
 */
(function (ns) {
	let doorbellTimer = null;
	let doorbellCloudResetTimer = null;

	function clampNumber(val, min, max) {
		return Math.min(max, Math.max(min, val));
	}

	ns.toggleTheme = function () {
		const html = document.documentElement;
		const isDark = html.classList.toggle("dark");
		localStorage.setItem("aura-home-theme", isDark ? "dark" : "light");

		const iconDark = document.getElementById("theme-icon-dark");
		const iconLight = document.getElementById("theme-icon-light");
		if (iconDark && iconLight) {
			iconDark.classList.toggle("hidden", isDark);
			iconLight.classList.toggle("hidden", !isDark);
		}

		ns.showNotification(
			isDark ? "Tema gelap diaktifkan" : "Tema terang diaktifkan",
		);
	};

	ns.toggleSound = function () {
		ns.state.soundEnabled = !ns.state.soundEnabled;

		const btn = document.getElementById("btn-sound");
		const iconOn = document.getElementById("sound-icon-on");
		const iconOff = document.getElementById("sound-icon-off");
		const accIconOn = document.getElementById("accordion-sound-icon-on");
		const accIconOff = document.getElementById("accordion-sound-icon-off");
		const accText = document.getElementById("accordion-sound-text");

		if (ns.state.soundEnabled) {
			if (iconOn) iconOn.classList.remove("hidden");
			if (iconOff) iconOff.classList.add("hidden");
			if (btn) {
				btn.classList.remove("text-zinc-400", "dark:text-zinc-500");
				btn.classList.add("text-zinc-800", "dark:text-zinc-200");
			}
			if (accIconOn) accIconOn.classList.remove("hidden");
			if (accIconOff) accIconOff.classList.add("hidden");
			if (accText) accText.textContent = "Suara Aktif";
			ns.showNotification("Efek suara diaktifkan");
		} else {
			if (iconOn) iconOn.classList.add("hidden");
			if (iconOff) iconOff.classList.remove("hidden");
			if (btn) {
				btn.classList.remove("text-zinc-800", "dark:text-zinc-200");
				btn.classList.add("text-zinc-400", "dark:text-zinc-500");
			}
			if (accIconOn) accIconOn.classList.add("hidden");
			if (accIconOff) accIconOff.classList.remove("hidden");
			if (accText) accText.textContent = "Suara Dibisukan";
			ns.showNotification("Efek suara dibisukan");
		}

		if (typeof ns.manageOverheatAudio === "function") {
			ns.manageOverheatAudio(ns.state.temp >= ns.state.threshold);
		}
	};

	ns.setAmbiance = function (isNight) {
		ns.state.isNight = Boolean(isNight);
		ns.renderUI();
		if (ns.state.autoLighting) {
			ns.showNotification(
				ns.state.isNight
					? "Kamar 1 gelap • Seluruh lampu utama otomatis menyala"
					: "Kamar 1 terang • Seluruh lampu utama otomatis padam",
				"accent",
			);
		} else {
			ns.showNotification(
				ns.state.isNight
					? "Simulasi gelap di Kamar 1 aktif"
					: "Simulasi terang di Kamar 1 aktif",
			);
		}
	};

	ns.toggleAllLights = function (turnOn) {
		if (ns.state.autoLighting) {
			ns.state.autoLighting = false;
		}
		ns.ROOM_KEYS.forEach((key) => {
			ns.state.rooms[key] = Boolean(turnOn);
		});

		ns.syncAllRoomsToCloud(turnOn ? 1 : 0);
		ns.renderUI();
		ns.showNotification(
			turnOn
				? "Seluruh lampu utama dinyalakan"
				: "Seluruh lampu utama dipadamkan",
			turnOn ? "warm" : "accent",
		);
	};

	ns.toggleAutoLighting = function (enabled) {
		ns.state.autoLighting = Boolean(enabled);
		ns.syncPinToCloud(ns.PIN_MAP.autoLighting, enabled ? 1 : 0);
		ns.renderUI();
		ns.showNotification(
			enabled
				? "Pencahayaan otomatis diaktifkan"
				: "Kembali ke kontrol lampu manual",
			"accent",
		);
	};

	ns.toggleSingleRoom = function (roomKey, isOn) {
		if (!ns.ROOM_KEYS.includes(roomKey)) return;
		if (ns.state.autoLighting) {
			ns.showNotification("Matikan Pencahayaan Otomatis untuk mengatur manual");
			ns.renderUI();
			return;
		}
		ns.state.rooms[roomKey] = Boolean(isOn);
		ns.syncPinToCloud(ns.PIN_MAP[roomKey], isOn ? 1 : 0);
		ns.renderUI();
	};

	ns.toggleRoomFromMap = function (roomKey) {
		if (!ns.ROOM_KEYS.includes(roomKey)) return;
		if (ns.state.autoLighting) {
			ns.showNotification(
				"Lampu sedang dikelola otomatis oleh cahaya sekitar",
			);
			return;
		}
		ns.toggleSingleRoom(roomKey, !ns.state.rooms[roomKey]);
	};

	ns.toggleRgbGarasi = function (isOn) {
		ns.state.rgbGarasi = Boolean(isOn);
		ns.syncPinToCloud(ns.PIN_MAP.rgbGarasi, isOn ? 1 : 0);
		ns.renderUI();
		ns.showNotification(
			`Lampu RGB Garasi ${isOn ? "dinyalakan" : "dimatikan"}`,
		);
	};

	ns.resetNormalTemp = function () {
		ns.state.temp = 28.0;
		ns.state.humidity = 62;
		ns.syncBatchToCloud({
			[ns.PIN_MAP.temp]: 28,
			[ns.PIN_MAP.humidity]: 62,
		});
		ns.renderClimateUI();
		ns.showNotification(
			"Suhu dapur dikembalikan ke kondisi normal (28°C)",
			"accent",
		);
	};

	ns.onThresholdInput = function (val) {
		const parsed = parseInt(val, 10);
		if (Number.isNaN(parsed)) return;
		if (typeof ns.lockPin === "function") ns.lockPin(ns.PIN_MAP.threshold);
		ns.state.threshold = clampNumber(parsed, 20, 50);
		ns.renderClimateUI();
	};

	ns.onThresholdCommit = function (val) {
		const parsed = parseInt(val, 10);
		if (Number.isNaN(parsed)) return;
		ns.state.threshold = clampNumber(parsed, 20, 50);
		ns.syncPinToCloud(ns.PIN_MAP.threshold, ns.state.threshold);
		ns.renderClimateUI();
		ns.showNotification(`Batas suhu aman diatur ke ${ns.state.threshold}°C`);
	};

	ns.onSimTempInput = function (val) {
		const parsed = parseFloat(val);
		if (Number.isNaN(parsed)) return;
		if (typeof ns.lockPin === "function") ns.lockPin(ns.PIN_MAP.temp);
		ns.state.temp = clampNumber(parsed, 20, 50);
		ns.renderClimateUI();
	};

	ns.onSimTempCommit = function (val) {
		const parsed = parseFloat(val);
		if (Number.isNaN(parsed)) return;
		ns.state.temp = clampNumber(parsed, 20, 50);
		ns.syncPinToCloud(ns.PIN_MAP.temp, ns.state.temp);
		ns.renderClimateUI();
	};

	ns.toggleSimAccordion = function () {
		const body = document.getElementById("sim-accordion-body");
		const chevron = document.getElementById("sim-accordion-chevron");
		if (!body) return;
		const isHidden = body.classList.contains("hidden");
		body.classList.toggle("hidden");
		if (chevron) {
			chevron.style.transform = isHidden ? "rotate(180deg)" : "rotate(0deg)";
		}
	};

	ns.triggerDoorbellFeedback = function (
		notificationText = "Bel rumah dibunyikan",
	) {
		ns.state.doorbellActive = true;
		ns.playDoorbellChime();
		ns.renderSpeakerUI();
		ns.showNotification(notificationText, "accent");

		if (doorbellTimer) clearTimeout(doorbellTimer);
		doorbellTimer = setTimeout(() => {
			ns.state.doorbellActive = false;
			doorbellTimer = null;
			ns.renderSpeakerUI();
		}, 1800);
	};

	ns.ringDoorbell = function () {
		ns.triggerDoorbellFeedback("Bel rumah dibunyikan");

		if (
			typeof ns.isCloudConfigured === "function"
				? ns.isCloudConfigured()
				: Boolean(ns.BLYNK_CONFIG.token)
		) {
			if (doorbellCloudResetTimer) clearTimeout(doorbellCloudResetTimer);
			ns.syncPinToCloud(ns.PIN_MAP.doorbell, 1);
			doorbellCloudResetTimer = setTimeout(() => {
				doorbellCloudResetTimer = null;
				ns.syncPinToCloud(ns.PIN_MAP.doorbell, 0);
			}, 800);
		}
	};

	window.addEventListener("DOMContentLoaded", () => {
		const savedTheme = localStorage.getItem("aura-home-theme");
		if (savedTheme === "dark") {
			document.documentElement.classList.add("dark");
			const iconDark = document.getElementById("theme-icon-dark");
			const iconLight = document.getElementById("theme-icon-light");
			if (iconDark && iconLight) {
				iconDark.classList.add("hidden");
				iconLight.classList.remove("hidden");
			}
		}

		if (window.lucide) {
			window.lucide.createIcons();
		}
		ns.updateClockAndGreeting();
		setInterval(ns.updateClockAndGreeting, 15000);
		ns.renderUI();

		if (
			typeof ns.isCloudConfigured === "function"
				? ns.isCloudConfigured()
				: Boolean(ns.BLYNK_CONFIG.token)
		) {
			ns.pollCloudData();
			setInterval(ns.pollCloudData, 2000);
		}
	});

	document.addEventListener("visibilitychange", () => {
		if (
			document.visibilityState === "visible" &&
			(typeof ns.isCloudConfigured === "function"
				? ns.isCloudConfigured()
				: Boolean(ns.BLYNK_CONFIG.token))
		) {
			ns.pollCloudData();
		}
	});

	window.addEventListener("online", () => {
		ns.renderUI();
		ns.showNotification("Koneksi kembali terhubung", "neutral");
		if (
			typeof ns.isCloudConfigured === "function"
				? ns.isCloudConfigured()
				: Boolean(ns.BLYNK_CONFIG.token)
		) {
			ns.pollCloudData();
		}
	});

	window.addEventListener("offline", () => {
		ns.renderUI();
		ns.showNotification("Mode offline aktif — kontrol cloud tertunda", "warm");
	});

	if (
		"serviceWorker" in navigator &&
		(window.location.protocol === "https:" ||
			window.location.protocol === "http:")
	) {
		window.addEventListener("load", () => {
			navigator.serviceWorker.register("./sw.js").catch(() => {
				// Abaikan jika browser/WebView menonaktifkan Service Worker
			});
		});
	}
})(window.AuraHome);
