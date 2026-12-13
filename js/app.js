/**
 * Modul pengendali interaksi pengguna dan inisialisasi aplikasi.
 */
(function (ns) {
	const AMBIENT_KEYS = new Set(["rgbTamu", "rgbGarasi"]);
	let doorbellTimer = null;
	let doorbellCloudResetTimer = null;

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

		ns.showNotification(isDark ? "Tema gelap diaktifkan" : "Tema terang diaktifkan");
	};

	ns.toggleSound = function () {
		ns.state.soundEnabled = !ns.state.soundEnabled;
		const btn = document.getElementById("btn-sound");
		const iconOn = document.getElementById("sound-icon-on");
		const iconOff = document.getElementById("sound-icon-off");

		if (ns.state.soundEnabled) {
			iconOn.classList.remove("hidden");
			iconOff.classList.add("hidden");
			btn.classList.remove("text-zinc-400", "dark:text-zinc-500");
			btn.classList.add("text-zinc-800", "dark:text-zinc-200");
		} else {
			iconOn.classList.add("hidden");
			iconOff.classList.remove("hidden");
			btn.classList.remove("text-zinc-800", "dark:text-zinc-200");
			btn.classList.add("text-zinc-400", "dark:text-zinc-500");
		}

		ns.showNotification(
			ns.state.soundEnabled ? "Suara bel diaktifkan" : "Suara bel dibisukan",
		);
	};

	ns.setAmbiance = function (isNight) {
		ns.state.isNight = Boolean(isNight);
		ns.renderUI();
		if (ns.state.autoLighting) {
			ns.showNotification(
				ns.state.isNight
					? "Kamar 1 gelap • Seluruh lampu otomatis menyala"
					: "Kamar 1 terang • Seluruh lampu otomatis padam",
				"warm",
			);
		} else {
			ns.showNotification(
				ns.state.isNight
					? "Atap Kamar 1 ditutup (Aktifkan Pencahayaan Otomatis untuk melihat efeknya)"
					: "Atap Kamar 1 dibuka kembali",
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
				? "Seluruh lampu ruangan dinyalakan"
				: "Seluruh lampu ruangan dipadamkan",
			turnOn ? "warm" : "neutral",
		);
	};

	ns.toggleAutoLighting = function (enabled) {
		ns.state.autoLighting = Boolean(enabled);
		ns.syncPinToCloud(ns.PIN_MAP.autoLighting, enabled ? 1 : 0);
		ns.renderUI();
		ns.showNotification(
			enabled
				? "Pencahayaan otomatis aktif mengikuti cahaya Kamar 1"
				: "Pencahayaan kembali ke kontrol manual",
			"accent",
		);
	};

	ns.toggleSingleRoom = function (roomKey, isOn) {
		if (!ns.ROOM_KEYS.includes(roomKey)) return;
		if (ns.state.autoLighting) {
			ns.showNotification(
				"Matikan Pencahayaan Otomatis untuk mengatur ruangan manual",
			);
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
			ns.showNotification("Mode otomatis aktif • Gunakan simulasi tutup atap Kamar 1");
			return;
		}
		ns.toggleSingleRoom(roomKey, !ns.state.rooms[roomKey]);
	};

	ns.toggleAmbient = function (targetKey, isOn) {
		if (!AMBIENT_KEYS.has(targetKey)) return;
		ns.state[targetKey] = Boolean(isOn);
		ns.syncPinToCloud(ns.PIN_MAP[targetKey], isOn ? 1 : 0);
		ns.renderUI();

		const label =
			targetKey === "rgbTamu" ? "Lampu RGB Ruang Tamu" : "Lampu RGB Garasi";
		ns.showNotification(`${label} ${isOn ? "dinyalakan" : "dimatikan"}`, "accent");
	};

	ns.triggerDoorbellFeedback = function (
		notificationText = "Bel rumah dibunyikan di area garasi",
	) {
		ns.playDoorbellChime();
		ns.state.doorbellActive = true;
		ns.renderUI();
		ns.showNotification(notificationText, "accent");

		if (doorbellTimer) clearTimeout(doorbellTimer);
		doorbellTimer = setTimeout(() => {
			ns.state.doorbellActive = false;
			doorbellTimer = null;
			ns.renderUI();
		}, 1800);
	};

	ns.ringDoorbell = function () {
		ns.triggerDoorbellFeedback("Bel rumah dibunyikan di area garasi");

		if (
			typeof ns.isCloudConfigured === "function" ? ns.isCloudConfigured() : Boolean(ns.BLYNK_CONFIG.token)
		) {
			if (doorbellCloudResetTimer) clearTimeout(doorbellCloudResetTimer);
			ns.syncPinToCloud(ns.PIN_MAP.doorbell, 1);
			doorbellCloudResetTimer = setTimeout(() => {
				doorbellCloudResetTimer = null;
				ns.syncPinToCloud(ns.PIN_MAP.doorbell, 0);
			}, 900);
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
			typeof ns.isCloudConfigured === "function" ? ns.isCloudConfigured() : Boolean(ns.BLYNK_CONFIG.token)
		) {
			ns.pollCloudData();
			setInterval(ns.pollCloudData, 2000);
		}
	});

	document.addEventListener("visibilitychange", () => {
		if (
			document.visibilityState === "visible" &&
			(typeof ns.isCloudConfigured === "function" ? ns.isCloudConfigured() : Boolean(ns.BLYNK_CONFIG.token))
		) {
			ns.pollCloudData();
		}
	});

	window.addEventListener("online", () => {
		ns.renderUI();
		ns.showNotification("Koneksi kembali terhubung", "neutral");
		if (
			typeof ns.isCloudConfigured === "function" ? ns.isCloudConfigured() : Boolean(ns.BLYNK_CONFIG.token)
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
		(window.location.protocol === "https:" || window.location.protocol === "http:")
	) {
		window.addEventListener("load", () => {
			navigator.serviceWorker.register("./sw.js").catch(() => {
				// Abaikan jika browser/WebView menonaktifkan Service Worker
			});
		});
	}
})(window.AuraHome);
