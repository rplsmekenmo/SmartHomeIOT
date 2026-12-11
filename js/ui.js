/**
 * Modul render antarmuka, jam, sapaan, dan notifikasi toast.
 */
(function (ns) {
	ns.updateClockAndGreeting = function () {
		const now = new Date();
		const hours = now.getHours();
		const minutes = String(now.getMinutes()).padStart(2, "0");

		const clockEl = document.getElementById("header-clock");
		if (clockEl) {
			clockEl.textContent = `${String(hours).padStart(2, "0")}:${minutes}`;
		}

		let greeting = "Selamat Datang di Rumah";
		if (hours >= 5 && hours < 11) {
			greeting = "Selamat Pagi • Selamat Datang di Rumah";
		} else if (hours >= 11 && hours < 15) {
			greeting = "Selamat Siang • Selamat Datang di Rumah";
		} else if (hours >= 15 && hours < 18) {
			greeting = "Selamat Sore • Selamat Datang di Rumah";
		} else {
			greeting = "Selamat Malam • Selamat Beristirahat";
		}

		const greetingEl = document.getElementById("header-greeting");
		if (greetingEl) greetingEl.textContent = greeting;
	};

	ns.showNotification = function (text, tone = "neutral") {
		const container = document.getElementById("toast-container");
		if (!container) return;

		const el = document.createElement("div");
		const tones = {
			neutral:
				"border-[#E2DFD7] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100",
			warm: "border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/90 text-amber-950 dark:text-amber-100",
			alert:
				"border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/90 text-red-900 dark:text-red-100",
		};

		el.className = `toast-item pointer-events-auto px-3.5 py-2.5 rounded-lg border shadow-md text-xs font-medium flex items-center gap-2 transition-all duration-200 ${tones[tone] || tones.neutral}`;
		el.textContent = text;
		container.appendChild(el);

		setTimeout(() => {
			el.style.opacity = "0";
			el.style.transform = "translateY(6px)";
			setTimeout(() => el.remove(), 220);
		}, 2500);
	};

	function renderMasterSwitches(s, activeCount, allLit) {
		const isAuto = s.autoLighting;

		// 1. Master Switch: Semua Lampu
		const allLightsInput = document.getElementById("toggle-all-lights");
		const allLightsBox = document.getElementById("all-lights-box");
		const allLightsIcon = document.getElementById("all-lights-icon");
		const allLightsTitle = document.getElementById("all-lights-title");
		const allLightsSub = document.getElementById("all-lights-subtitle");

		allLightsInput.checked = allLit;
		if (allLit) {
			allLightsBox.className =
				"flex items-center justify-between gap-4 bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 px-4 py-3 rounded-xl transition-all";
			allLightsIcon.className =
				"w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-900/50 border border-amber-300 dark:border-amber-700 flex items-center justify-center text-amber-700 dark:text-amber-300 transition-all";
			allLightsTitle.textContent = "Matikan Semua Lampu";
			allLightsTitle.className = "text-xs font-semibold text-zinc-900 dark:text-zinc-100";
			allLightsSub.textContent = "Semua 5 ruangan menyala";
			allLightsSub.className = "text-[11px] font-medium text-amber-800 dark:text-amber-300";
		} else {
			allLightsBox.className =
				"flex items-center justify-between gap-4 bg-[#F8F7F3] dark:bg-zinc-800/70 border border-[#E2DFD7] dark:border-zinc-700 px-4 py-3 rounded-xl transition-all";
			allLightsIcon.className =
				"w-9 h-9 rounded-lg bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-400 transition-all";
			allLightsTitle.textContent = "Nyalakan Semua Lampu";
			allLightsTitle.className = "text-xs font-semibold text-zinc-900 dark:text-zinc-100";
			allLightsSub.textContent =
				activeCount > 0
					? `${activeCount} dari 5 ruangan menyala`
					: "Seluruh lampu padam";
			allLightsSub.className = "text-[11px] text-zinc-500 dark:text-zinc-400";
		}

		// 2. Master Switch: Pencahayaan Otomatis
		document.getElementById("toggle-auto").checked = isAuto;
		const autoBox = document.getElementById("auto-lights-box");
		const autoBadge = document.getElementById("auto-badge");
		const autoSubtitle = document.getElementById("auto-subtitle");
		const autoLightsIcon = document.getElementById("auto-lights-icon");

		if (isAuto) {
			autoBox.className =
				"flex items-center justify-between gap-4 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 px-4 py-3 rounded-xl transition-all";
			autoBadge.classList.remove("hidden");
			autoSubtitle.textContent = "Mengikuti sensor cahaya ruangan";
			autoSubtitle.className = "text-[11px] font-medium text-blue-700 dark:text-blue-300";
			autoLightsIcon.className =
				"w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-700 dark:text-blue-300 transition-all";
		} else {
			autoBox.className =
				"flex items-center justify-between gap-4 bg-[#F8F7F3] dark:bg-zinc-800/70 border border-[#E2DFD7] dark:border-zinc-700 px-4 py-3 rounded-xl transition-all";
			autoBadge.classList.add("hidden");
			autoSubtitle.textContent = "Saat ini kontrol manual";
			autoSubtitle.className = "text-[11px] text-zinc-500 dark:text-zinc-400";
			autoLightsIcon.className =
				"w-9 h-9 rounded-lg bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-400 transition-all";
		}
	}

	function renderAmbianceControls(s) {
		const btnDay = document.getElementById("btn-day");
		const btnNight = document.getElementById("btn-night");
		const floorplanCanvas = document.getElementById("floorplan-canvas");
		const badgeAmbianceText = document.getElementById("badge-ambiance-text");
		const badgeAmbiance = document.getElementById("badge-ambiance");

		if (s.isNight) {
			floorplanCanvas.classList.add("night-mode");
			btnNight.className =
				"flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm transition";
			btnDay.className =
				"flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition";
			badgeAmbianceText.textContent = "Gelap";
			badgeAmbiance.className =
				"inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400";
		} else {
			floorplanCanvas.classList.remove("night-mode");
			btnDay.className =
				"flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm border border-[#E2DFD7] dark:border-zinc-700 transition";
			btnNight.className =
				"flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition";
			badgeAmbianceText.textContent = "Terang";
			badgeAmbiance.className =
				"inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400";
		}
	}

	function renderRooms(s) {
		const isAuto = s.autoLighting;

		ns.ROOM_KEYS.forEach((key) => {
			const isLit = isAuto ? s.isNight : s.rooms[key];

			// Switch Card
			const inputEl = document.getElementById(`input-${key}`);
			const cardEl = document.getElementById(`switch-card-${key}`);
			const iconEl = document.getElementById(`switch-icon-${key}`);
			const statusEl = document.getElementById(`switch-status-${key}`);

			inputEl.checked = isLit;
			inputEl.disabled = isAuto;

			if (isAuto) cardEl.classList.add("opacity-65");
			else cardEl.classList.remove("opacity-65");

			if (isLit) {
				cardEl.className =
					"rounded-xl bg-amber-50/75 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-700 p-4 flex items-center justify-between transition-all";
				iconEl.className =
					"w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/50 border border-amber-300 dark:border-amber-700 flex items-center justify-center text-amber-700 dark:text-amber-300 transition-all";
				statusEl.textContent = isAuto ? "Menyala Otomatis" : "Menyala";
				statusEl.className = "text-xs font-medium text-amber-700 dark:text-amber-300";
			} else {
				cardEl.className =
					"rounded-xl bg-[#FAF9F5] dark:bg-zinc-800/60 border border-[#E2DFD7] dark:border-zinc-700 p-4 flex items-center justify-between transition-all";
				iconEl.className =
					"w-10 h-10 rounded-lg bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-400 transition-all";
				statusEl.textContent = "Mati";
				statusEl.className = "text-xs text-zinc-500 dark:text-zinc-400";
			}

			// Floorplan Tile
			const roomCard = document.getElementById(`room-${key}`);
			const labelMap = document.getElementById(`label-map-${key}`);

			if (isLit) roomCard.classList.add("room-illuminated");
			else roomCard.classList.remove("room-illuminated");

			labelMap.textContent = isLit ? "ON" : "OFF";
			labelMap.className = isLit
				? "font-mono-num text-[11px] font-semibold px-1.5 py-0.5 rounded bg-amber-200/80 text-amber-900"
				: "font-mono-num text-[11px] font-medium text-zinc-400";

			if (key === "garasi") {
				const g1 = document.getElementById("icon-map-garasi1");
				const g2 = document.getElementById("icon-map-garasi2");
				const cls = isLit
					? "w-4 h-4 text-amber-600 transition-colors"
					: "w-4 h-4 text-zinc-400 transition-colors";
				g1.setAttribute("class", cls);
				g2.setAttribute("class", cls);
			} else {
				const mapIcon = document.getElementById(`icon-map-${key}`);
				mapIcon.setAttribute(
					"class",
					isLit
						? "w-4 h-4 text-amber-600 transition-colors"
						: "w-4 h-4 text-zinc-400 transition-colors",
				);
			}
		});
	}

	function renderAmbientRGB(s) {
		const rgbOn = s.ambientRGB;
		document.getElementById("input-ambient").checked = rgbOn;

		const ambCard = document.getElementById("switch-card-ambient");
		const ambIcon = document.getElementById("switch-icon-ambient");
		const ambStatus = document.getElementById("switch-status-ambient");

		const mapTamu = document.getElementById("room-tamu");
		const mapGarasi = document.getElementById("room-garasi");
		const iconAmbTamu = document.getElementById("icon-ambient-tamu");
		const iconAmbGarasi = document.getElementById("icon-ambient-garasi");

		if (rgbOn) {
			ambCard.classList.add("ambient-on");
			ambIcon.className =
				"w-10 h-10 rounded-lg bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 flex items-center justify-center ambient-icon-on transition-all";
			ambStatus.textContent = "Aktif • Ruang Tamu & Garasi";
			ambStatus.className = "text-xs font-medium text-blue-700 dark:text-blue-400";

			mapTamu.classList.add("ambient-on");
			mapGarasi.classList.add("ambient-on");
			iconAmbTamu.setAttribute("class", "w-4 h-4 ambient-icon-on");
			iconAmbGarasi.setAttribute("class", "w-4 h-4 ambient-icon-on");
		} else {
			ambCard.classList.remove("ambient-on");
			ambIcon.className =
				"w-10 h-10 rounded-lg bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-400 transition-all";
			ambStatus.textContent = "Ruang Tamu & Garasi";
			ambStatus.className = "text-xs text-zinc-500 dark:text-zinc-400";

			mapTamu.classList.remove("ambient-on");
			mapGarasi.classList.remove("ambient-on");
			iconAmbTamu.setAttribute("class", "w-4 h-4 text-zinc-300");
			iconAmbGarasi.setAttribute("class", "w-4 h-4 text-zinc-300");
		}
	}

	function renderClimateAndSafety(s) {
		document.getElementById("text-temp").textContent = s.temperature;
		document.getElementById("text-humidity").textContent = s.humidity;
		document.getElementById("text-limit").textContent = s.tempLimit;
		document.getElementById("slider-limit").value = s.tempLimit;
		document.getElementById("text-sim-temp").textContent = s.temperature;
		document.getElementById("slider-sim-temp").value = s.temperature;

		// Thermal progress bar (20°C to 45°C range)
		const pct = Math.min(100, Math.max(0, ((s.temperature - 20) / 25) * 100));
		const limitPct = Math.min(100, Math.max(0, ((s.tempLimit - 20) / 25) * 100));
		const tempBar = document.getElementById("temp-bar-fill");
		const limitMarker = document.getElementById("temp-limit-marker");
		if (tempBar) tempBar.style.width = `${pct}%`;
		if (limitMarker) limitMarker.style.left = `${limitPct}%`;

		const isHighTemp = s.temperature >= s.tempLimit;
		s.isAlertActive = isHighTemp;

		const safetyCard = document.getElementById("safety-card");
		const comfortBadge = document.getElementById("comfort-badge");
		const mapTempDisplay = document.getElementById("map-temp-display");
		const statusPill = document.getElementById("home-status-pill");
		const statusDot = document.getElementById("home-status-dot");
		const statusText = document.getElementById("home-status-text");

		const bellCard = document.getElementById("bell-status-card");
		const bellCircle = document.getElementById("bell-icon-circle");
		const bellText = document.getElementById("bell-status-text");

		if (isHighTemp) {
			safetyCard.classList.add("safety-alert-active");
			if (tempBar) {
				tempBar.className = "h-full rounded-full bg-red-600 transition-all duration-200";
			}
			comfortBadge.className =
				"px-2.5 py-1 rounded-md text-xs font-semibold bg-red-100 text-red-800 border border-red-300";
			comfortBadge.textContent = "Suhu Tinggi";
			mapTempDisplay.textContent = `${s.temperature}°C • Panas`;
			mapTempDisplay.className = "font-mono-num text-[11px] text-red-600 font-semibold";

			statusPill.className =
				"flex items-center gap-2 px-3 py-1.5 rounded-md bg-red-50 border border-red-200 text-red-700 text-xs font-semibold transition-all";
			statusDot.className = "w-2 h-2 rounded-full bg-red-600 animate-ping";
			statusText.textContent = "Peringatan Suhu Dapur";

			bellCard.className =
				"mt-4 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 flex items-center gap-2.5 transition-all";
			bellCircle.className =
				"w-8 h-8 rounded-md bg-red-600 flex items-center justify-center text-white shrink-0";
			bellText.textContent = "Peringatan Panas Aktif";
			bellText.className = "text-[11px] font-semibold text-red-700 dark:text-red-300";
		} else {
			safetyCard.classList.remove("safety-alert-active");
			if (tempBar) {
				tempBar.className = "h-full rounded-full bg-zinc-900 dark:bg-zinc-200 transition-all duration-200";
			}
			comfortBadge.className =
				"px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800";
			comfortBadge.textContent = "Nyaman";
			mapTempDisplay.textContent = `${s.temperature}°C • Nyaman`;
			mapTempDisplay.className = "font-mono-num text-[11px] text-zinc-500 dark:text-zinc-400 font-medium";

			statusPill.className =
				"flex items-center gap-2 px-3 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-medium transition-all";
			statusDot.className = "w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400";
			statusText.textContent = "Terhubung • Aman";

			bellCard.className =
				"mt-4 p-2.5 rounded-lg bg-[#F8F7F3] dark:bg-zinc-800/80 border border-[#E2DFD7] dark:border-zinc-700 flex items-center gap-2.5 transition-all";
			bellCircle.className =
				"w-8 h-8 rounded-md bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-400 shrink-0";
			bellText.textContent = "Siaga";
			bellText.className = "text-[11px] text-zinc-500 dark:text-zinc-400";
		}
	}

	ns.renderUI = function () {
		const s = ns.state;
		const activeCount = ns.ROOM_KEYS.filter((key) =>
			s.autoLighting ? s.isNight : s.rooms[key],
		).length;
		const allLit = activeCount === ns.ROOM_KEYS.length;

		renderMasterSwitches(s, activeCount, allLit);
		renderAmbianceControls(s);
		renderRooms(s);
		renderAmbientRGB(s);
		renderClimateAndSafety(s);
	};
})(window.AuraHome);
