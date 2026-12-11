/**
 * Modul pengendali interaksi pengguna dan inisialisasi aplikasi.
 */
(function (ns) {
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
			btn.classList.remove("text-zinc-400");
			btn.classList.add("text-zinc-800");
		} else {
			iconOn.classList.add("hidden");
			iconOff.classList.remove("hidden");
			btn.classList.remove("text-zinc-800");
			btn.classList.add("text-zinc-400");
		}

		ns.showNotification(
			ns.state.soundEnabled
				? "Suara notifikasi diaktifkan"
				: "Suara notifikasi dibisukan",
		);
	};

	ns.setAmbiance = function (isNight) {
		ns.state.isNight = isNight;
		ns.renderUI();
		if (ns.state.autoLighting) {
			ns.showNotification(
				isNight
					? "Atap ditutup: seluruh lampu menyala otomatis"
					: "Atap terbuka: seluruh lampu padam otomatis",
				"warm",
			);
		} else {
			ns.showNotification(
				isNight ? "Simulasi suasana gelap aktif" : "Simulasi suasana terang aktif",
			);
		}
	};

	ns.toggleAllLights = function (turnOn) {
		if (ns.state.autoLighting) {
			ns.state.autoLighting = false;
		}
		ns.ROOM_KEYS.forEach((key) => {
			ns.state.rooms[key] = turnOn;
		});

		ns.syncAllRoomsToCloud(turnOn ? 1 : 0);
		ns.renderUI();
		ns.showNotification(
			turnOn
				? "Seluruh lampu ruangan dinyalakan"
				: "Seluruh lampu ruangan dimatikan",
			turnOn ? "warm" : "neutral",
		);
	};

	ns.toggleAutoLighting = function (enabled) {
		ns.state.autoLighting = enabled;
		ns.syncPinToCloud(ns.PIN_MAP.autoLighting, enabled ? 1 : 0);
		ns.renderUI();
		ns.showNotification(
			enabled
				? "Pencahayaan otomatis diaktifkan"
				: "Kembali ke pengaturan lampu manual",
		);
	};

	ns.toggleSingleRoom = function (roomKey, isOn) {
		if (ns.state.autoLighting) {
			ns.showNotification(
				"Nonaktifkan pencahayaan otomatis untuk mengatur lampu per ruangan",
			);
			ns.renderUI();
			return;
		}
		ns.state.rooms[roomKey] = isOn;
		ns.syncPinToCloud(ns.PIN_MAP[roomKey], isOn ? 1 : 0);
		ns.renderUI();
	};

	ns.toggleRoomFromMap = function (roomKey) {
		if (ns.state.autoLighting) {
			ns.showNotification("Mode otomatis sedang aktif mengikuti cahaya ruangan");
			return;
		}
		ns.toggleSingleRoom(roomKey, !ns.state.rooms[roomKey]);
	};

	ns.toggleAmbient = function (isOn) {
		ns.state.ambientRGB = isOn;
		ns.syncPinToCloud(ns.PIN_MAP.ambientRGB, isOn ? 1 : 0);
		ns.renderUI();
		ns.showNotification(
			isOn ? "Lampu Ambient RGB dinyalakan" : "Lampu Ambient RGB dimatikan",
		);
	};

	ns.updateTempLimit = function (val) {
		ns.state.tempLimit = Number(val);
		ns.syncPinToCloud(ns.PIN_MAP.tempLimit, ns.state.tempLimit);
		ns.renderUI();
	};

	ns.updateSimulatedTemp = function (val) {
		ns.state.temperature = Number(val);
		ns.renderUI();
	};

	ns.ringDoorbell = function () {
		ns.playDoorbellChime();

		const bellCard = document.getElementById("bell-status-card");
		const bellCircle = document.getElementById("bell-icon-circle");
		const bellText = document.getElementById("bell-status-text");

		bellCard.className =
			"mt-4 p-2.5 rounded-lg bg-blue-50 border border-blue-300 flex items-center gap-2.5 transition-all";
		bellCircle.className =
			"w-8 h-8 rounded-md bg-blue-600 flex items-center justify-center text-white shrink-0 animate-bounce";
		bellText.textContent = "Bel Berbunyi...";
		bellText.className = "text-[11px] font-semibold text-blue-700";

		ns.showNotification("Bel pintu dibunyikan");

		if (ns.BLYNK_CONFIG.token) {
			ns.syncPinToCloud(ns.PIN_MAP.doorbell, 1);
			setTimeout(() => ns.syncPinToCloud(ns.PIN_MAP.doorbell, 0), 800);
		}

		setTimeout(() => {
			ns.renderUI();
		}, 1300);
	};

	// Bunyi peringatan lembut berkala saat suhu melewati batas
	setInterval(() => {
		if (ns.state.isAlertActive) {
			ns.playSafetyBeep();
		}
	}, 850);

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

		if (ns.BLYNK_CONFIG.token) {
			ns.pollCloudData();
			setInterval(ns.pollCloudData, 2000);
		}
	});
})(window.AuraHome);
