/**
 * Modul render antarmuka, jam, sapaan, iklim dapur, bel, dan notifikasi toast.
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

		let greet = "Selamat Datang";
		if (hours >= 5 && hours < 11) greet = "Selamat Pagi";
		else if (hours >= 11 && hours < 15) greet = "Selamat Siang";
		else if (hours >= 15 && hours < 18) greet = "Selamat Sore";
		else greet = "Selamat Malam";

		const greetingEl = document.getElementById("header-greeting");
		if (greetingEl) greetingEl.textContent = `Smart Home Control • ${greet}`;
	};

	ns.showNotification = function (text, tone = "neutral") {
		const container = document.getElementById("toast-container");
		if (!container) return;

		const el = document.createElement("div");
		const tones = {
			neutral:
				"border-[#E2DFD7] dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100",
			warm: "border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/90 text-amber-950 dark:text-amber-100",
			accent:
				"border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/90 text-blue-950 dark:text-blue-100",
			danger:
				"border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/90 text-red-900 dark:text-red-100",
		};

		el.className = `toast-item pointer-events-auto px-3.5 py-2.5 rounded-lg border shadow-md text-xs font-medium flex items-center gap-2 transition-all duration-200 ${tones[tone] || tones.neutral}`;
		el.textContent = text;
		container.appendChild(el);

		setTimeout(() => {
			el.style.opacity = "0";
			el.style.transform = "translateY(6px)";
			setTimeout(() => el.remove(), 220);
		}, 2400);
	};

	function renderConnectionStatus(s) {
		const statusPill = document.getElementById("home-status-pill");
		const statusDot = document.getElementById("home-status-dot");
		const statusText = document.getElementById("home-status-text");
		if (!statusPill || !statusDot || !statusText) return;

		const configured =
			typeof ns.isCloudConfigured === "function"
				? ns.isCloudConfigured()
				: Boolean(ns.BLYNK_CONFIG.token);
		const isOnline =
			typeof navigator === "undefined" || navigator.onLine !== false;

		if (!configured) {
			statusPill.className =
				"flex items-center gap-2 px-3 py-1.5 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-medium transition-all";
			statusDot.className = "w-2 h-2 rounded-full bg-amber-500 animate-pulse";
			statusText.textContent = "Mode Simulasi";
			return;
		}

		if (isOnline && s.hardwareOnline === true) {
			statusPill.className =
				"flex items-center gap-2 px-3 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-medium transition-all";
			statusDot.className =
				"w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse";
			statusText.textContent = "Terhubung";
		} else if (isOnline) {
			statusPill.className =
				"flex items-center gap-2 px-3 py-1.5 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-medium transition-all";
			statusDot.className = "w-2 h-2 rounded-full bg-amber-500";
			statusText.textContent = "ESP32 Offline";
		} else {
			statusPill.className =
				"flex items-center gap-2 px-3 py-1.5 rounded-md bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium transition-all";
			statusDot.className = "w-2 h-2 rounded-full bg-red-500";
			statusText.textContent = "Offline";
		}
	}

	function renderMasterControls(s, activeCount, allLit) {
		const isAuto = s.autoLighting;

		// 1. Master Control: Semua Lampu (Kiri)
		const allInput = document.getElementById("toggle-all-lights");
		const allBox = document.getElementById("master-all-box");
		const allIcon = document.getElementById("master-all-icon");
		const allSub = document.getElementById("master-all-subtitle");

		allInput.checked = allLit;
		if (allLit) {
			allBox.className =
				"flex items-center justify-between gap-4 bg-amber-50/90 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 px-4 sm:px-5 py-3.5 rounded-xl transition-all";
			allIcon.className =
				"w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/50 border border-amber-300 dark:border-amber-700 flex items-center justify-center text-amber-700 dark:text-amber-300 transition-all shrink-0";
			allSub.textContent = "Seluruh ruangan menyala";
			allSub.className =
				"text-xs font-medium text-amber-800 dark:text-amber-300";
		} else {
			allBox.className =
				"flex items-center justify-between gap-4 bg-[#F8F7F3] dark:bg-zinc-800/70 border border-[#E2DFD7] dark:border-zinc-700 px-4 sm:px-5 py-3.5 rounded-xl transition-all";
			allIcon.className =
				"w-10 h-10 rounded-lg bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-400 transition-all shrink-0";
			allSub.textContent =
				activeCount > 0
					? `${activeCount} dari 5 area menyala`
					: "Seluruh lampu ruangan padam";
			allSub.className = "text-xs text-zinc-500 dark:text-zinc-400";
		}

		// 2. Master Control: Pencahayaan Otomatis (Kanan)
		document.getElementById("toggle-auto-lights").checked = isAuto;
		const autoBox = document.getElementById("master-auto-box");
		const autoIcon = document.getElementById("master-auto-icon");
		const autoPill = document.getElementById("auto-active-pill");
		const autoSub = document.getElementById("master-auto-subtitle");
		const lockedBadge = document.getElementById("room-lights-locked-badge");

		if (isAuto) {
			autoBox.className =
				"flex items-center justify-between gap-4 bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 px-4 sm:px-5 py-3.5 rounded-xl transition-all";
			autoIcon.className =
				"w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-700 dark:text-blue-300 transition-all shrink-0";
			autoPill.classList.remove("hidden");
			autoSub.textContent = "Dikelola otomatis oleh cahaya sekitar";
			autoSub.className = "text-xs font-medium text-blue-700 dark:text-blue-300";
			lockedBadge.classList.remove("hidden");
			lockedBadge.classList.add("inline-flex");
		} else {
			autoBox.className =
				"flex items-center justify-between gap-4 bg-[#F8F7F3] dark:bg-zinc-800/70 border border-[#E2DFD7] dark:border-zinc-700 px-4 sm:px-5 py-3.5 rounded-xl transition-all";
			autoIcon.className =
				"w-10 h-10 rounded-lg bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-400 transition-all shrink-0";
			autoPill.classList.add("hidden");
			autoSub.textContent = "Kontrol manual tiap ruangan";
			autoSub.className = "text-xs text-zinc-500 dark:text-zinc-400";
			lockedBadge.classList.add("hidden");
			lockedBadge.classList.remove("inline-flex");
		}
	}

	function renderAmbianceControls(s) {
		const btnDay = document.getElementById("btn-day");
		const btnNight = document.getElementById("btn-night");
		const floorplanCanvas = document.getElementById("floorplan-canvas");
		const badgeAmbianceText = document.getElementById("badge-ambiance-text");
		const badgeAmbiance = document.getElementById("badge-ambiance");
		const sunIcon = document.getElementById("badge-ambiance-sun");
		const moonIcon = document.getElementById("badge-ambiance-moon");

		if (s.isNight) {
			floorplanCanvas.classList.add("night-mode");
			btnNight.className =
				"flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-sm transition";
			btnDay.className =
				"flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition";
			badgeAmbianceText.textContent = "Gelap";
			badgeAmbiance.className =
				"inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400";
			if (sunIcon) sunIcon.classList.add("hidden");
			if (moonIcon) moonIcon.classList.remove("hidden");
		} else {
			floorplanCanvas.classList.remove("night-mode");
			btnDay.className =
				"flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-sm border border-[#E2DFD7] dark:border-zinc-700 transition";
			btnNight.className =
				"flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition";
			badgeAmbianceText.textContent = "Terang";
			badgeAmbiance.className =
				"inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400";
			if (sunIcon) sunIcon.classList.remove("hidden");
			if (moonIcon) moonIcon.classList.add("hidden");
		}
	}

	function renderRooms(s) {
		const isAuto = s.autoLighting;

		ns.ROOM_KEYS.forEach((key) => {
			const isLit = isAuto ? s.isNight : s.rooms[key];

			// Room Switch Card
			const inputEl = document.getElementById(`input-${key}`);
			const cardEl = document.getElementById(`card-room-${key}`);
			const iconBox = document.getElementById(`icon-box-${key}`);
			const statusEl = document.getElementById(`status-room-${key}`);

			inputEl.checked = isLit;
			inputEl.disabled = isAuto;

			if (isLit) {
				cardEl.className = `${key === "garasi" ? "sm:col-span-2 xl:col-span-2 " : ""}rounded-xl bg-amber-50/75 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-700 p-4 flex items-center justify-between transition-all`;
				iconBox.className =
					"w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/50 border border-amber-300 dark:border-amber-700 flex items-center justify-center text-amber-700 dark:text-amber-300 transition-all shrink-0";
				statusEl.textContent =
					key === "garasi" ? "2 Titik Lampu • Menyala" : "Menyala";
				statusEl.className =
					"text-xs font-medium text-amber-700 dark:text-amber-300 truncate";
			} else {
				cardEl.className = `${key === "garasi" ? "sm:col-span-2 xl:col-span-2 " : ""}rounded-xl bg-[#FAF9F5] dark:bg-zinc-800/60 border border-[#E2DFD7] dark:border-zinc-700 p-4 flex items-center justify-between transition-all`;
				iconBox.className =
					"w-10 h-10 rounded-lg bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-400 transition-all shrink-0";
				statusEl.textContent =
					key === "garasi" ? "2 Titik Lampu • Mati" : "Mati";
				statusEl.className = "text-xs text-zinc-500 dark:text-zinc-400 truncate";
			}

			cardEl.classList.toggle("opacity-65", isAuto);

			// Floorplan Tile
			const roomCard = document.getElementById(`room-${key}`);
			const labelMap = document.getElementById(`label-map-${key}`);

			if (isLit) roomCard.classList.add("room-illuminated");
			else roomCard.classList.remove("room-illuminated");

			labelMap.textContent = isLit
				? key === "garasi"
					? "2 ON"
					: "ON"
				: "OFF";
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

	function renderRgbVisual(roomKey, isOn, prefix) {
		const mapCard = document.getElementById(`room-${roomKey}`);
		const mapIcon = document.getElementById(`icon-ambient-${roomKey}`);
		const card = document.getElementById(`card-${prefix}`);
		const iconBox = document.getElementById(`icon-box-${prefix}`);
		const status = document.getElementById(`status-${prefix}`);
		const input = document.getElementById(`input-${prefix}`);

		if (!input) return;
		input.checked = isOn;

		if (isOn) {
			if (mapCard) mapCard.classList.add("ambient-on");
			if (mapIcon) {
				mapIcon.setAttribute(
					"class",
					"w-4 h-4 ambient-icon-on transition-colors",
				);
			}
			card.className =
				"rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-300 dark:border-sky-800 p-4 flex items-center justify-between transition-all ambient-on";
			iconBox.className =
				"w-10 h-10 rounded-lg bg-sky-100/80 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 flex items-center justify-center ambient-icon-on transition-all shrink-0";
			status.textContent = "Menyala • Warna Ambien";
			status.className =
				"text-xs font-medium text-blue-700 dark:text-blue-400";
		} else {
			if (mapCard) mapCard.classList.remove("ambient-on");
			if (mapIcon) {
				mapIcon.setAttribute(
					"class",
					"w-4 h-4 text-zinc-300 dark:text-zinc-600 transition-colors",
				);
			}
			card.className =
				"rounded-xl bg-[#FAF9F5] dark:bg-zinc-800/60 border border-[#E2DFD7] dark:border-zinc-700 p-4 flex items-center justify-between transition-all";
			iconBox.className =
				"w-10 h-10 rounded-lg bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-400 transition-all shrink-0";
			status.textContent = "Mati";
			status.className = "text-xs text-zinc-500 dark:text-zinc-400";
		}
	}

	ns.renderSpeakerUI = function () {
		const s = ns.state;
		const isOverheat = s.temp >= s.threshold;
		const wallBox = document.getElementById("garage-wall-speaker");
		const circle = document.getElementById("speaker-icon-circle");
		const iconBell = document.getElementById("speaker-icon-bell");
		const iconAlert = document.getElementById("speaker-icon-alert");
		const status = document.getElementById("speaker-status-text");
		const wave1 = document.getElementById("speaker-wave-1");
		const wave2 = document.getElementById("speaker-wave-2");
		const btn = document.getElementById("btn-doorbell");
		const btnLabel = document.getElementById("btn-doorbell-label");

		if (s.doorbellActive) {
			if (wallBox) {
				wallBox.className =
					"mt-4 p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-300 dark:border-blue-800 flex items-center gap-2.5 transition-all";
			}
			if (circle) {
				circle.className =
					"relative z-10 w-8 h-8 rounded-md bg-blue-600 flex items-center justify-center text-white shrink-0 transition-all";
			}
			if (iconBell) iconBell.classList.remove("hidden");
			if (iconAlert) iconAlert.classList.add("hidden");
			if (status) {
				status.textContent = "Bel Berbunyi!";
				status.className =
					"text-[11px] font-semibold text-blue-700 dark:text-blue-300 truncate";
			}
			if (wave1) {
				wave1.className =
					"absolute inset-0 rounded-md border-2 border-blue-500 sound-wave-ring";
			}
			if (wave2) {
				wave2.className =
					"absolute inset-0 rounded-md border-2 border-sky-400 sound-wave-ring";
			}
			if (btn) btn.classList.add("ring-4", "ring-blue-500/30");
			if (btnLabel) btnLabel.textContent = "Ding-Dong! Berbunyi...";
		} else if (isOverheat) {
			if (wallBox) {
				wallBox.className =
					"mt-4 p-2.5 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 flex items-center gap-2.5 transition-all";
			}
			if (circle) {
				circle.className =
					"relative z-10 w-8 h-8 rounded-md bg-red-600 flex items-center justify-center text-white shrink-0 transition-all";
			}
			if (iconBell) iconBell.classList.add("hidden");
			if (iconAlert) iconAlert.classList.remove("hidden");
			if (status) {
				status.textContent = "Peringatan Suhu!";
				status.className =
					"text-[11px] font-semibold text-red-700 dark:text-red-300 truncate";
			}
			if (wave1) {
				wave1.className =
					"absolute inset-0 rounded-md border-2 border-red-500 sound-wave-ring";
			}
			if (wave2) {
				wave2.className =
					"absolute inset-0 rounded-md border-2 border-rose-400 sound-wave-ring";
			}
			if (btn) btn.classList.remove("ring-4", "ring-blue-500/30");
			if (btnLabel) btnLabel.textContent = "Bunyikan Bel Rumah";
		} else {
			if (wallBox) {
				wallBox.className =
					"mt-4 p-2.5 rounded-lg bg-[#F8F7F3] dark:bg-zinc-800/80 border border-[#E2DFD7] dark:border-zinc-700 flex items-center gap-2.5 transition-all";
			}
			if (circle) {
				circle.className =
					"relative z-10 w-8 h-8 rounded-md bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-400 shrink-0 transition-all";
			}
			if (iconBell) iconBell.classList.remove("hidden");
			if (iconAlert) iconAlert.classList.add("hidden");
			if (status) {
				status.textContent = "Siaga";
				status.className =
					"text-[11px] text-zinc-500 dark:text-zinc-400 truncate";
			}
			if (wave1) wave1.classList.add("hidden");
			if (wave2) wave2.classList.add("hidden");
			if (btn) btn.classList.remove("ring-4", "ring-blue-500/30");
			if (btnLabel) btnLabel.textContent = "Bunyikan Bel Rumah";
		}
	};

	ns.renderClimateUI = function () {
		const s = ns.state;
		const isOverheat = s.temp >= s.threshold;

		document.getElementById("readout-temp").textContent = s.temp.toFixed(1);
		document.getElementById("readout-humidity").textContent = s.humidity;
		document.getElementById("map-dapur-temp").textContent =
			`${s.temp.toFixed(1)}°C`;

		document.getElementById("slider-threshold").value = s.threshold;
		document.getElementById("label-threshold").textContent = `${s.threshold}°C`;
		document.getElementById("slider-sim-temp").value = Math.min(
			50,
			Math.max(20, s.temp),
		);
		document.getElementById("label-sim-temp").textContent =
			`${s.temp.toFixed(1)}°C`;

		const banner = document.getElementById("kitchen-safety-banner");
		const iconOk = document.getElementById("kitchen-safety-icon-ok");
		const iconAlert = document.getElementById("kitchen-safety-icon-alert");
		const bannerText = document.getElementById("kitchen-safety-text");
		const mapTempPill = document.getElementById("map-dapur-temp-pill");
		const climateCard = document.getElementById("kitchen-climate-card");

		if (isOverheat) {
			banner.className =
				"mb-4 px-3.5 py-2.5 rounded-lg bg-red-50 dark:bg-red-950/60 border border-red-300 dark:border-red-800 flex items-center gap-2.5 text-red-700 dark:text-red-300 text-xs font-semibold animate-pulse transition-all";
			if (iconOk) iconOk.classList.add("hidden");
			if (iconAlert) iconAlert.classList.remove("hidden");
			bannerText.textContent = "Peringatan: Suhu Dapur Tinggi!";
			mapTempPill.className =
				"mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono-num font-semibold bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-300 border border-red-300 dark:border-red-700 animate-pulse transition-all";
			climateCard.classList.add("safety-alert-active");
		} else {
			banner.className =
				"mb-4 px-3.5 py-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2.5 text-emerald-800 dark:text-emerald-300 text-xs font-semibold transition-all";
			if (iconOk) iconOk.classList.remove("hidden");
			if (iconAlert) iconAlert.classList.add("hidden");
			bannerText.textContent = "Kondisi Dapur Aman";
			mapTempPill.className =
				"mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-mono-num font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 transition-all";
			climateCard.classList.remove("safety-alert-active");
		}

		if (typeof ns.manageOverheatAudio === "function") {
			ns.manageOverheatAudio(isOverheat);
		}
		ns.renderSpeakerUI();
	};

	ns.renderUI = function () {
		const s = ns.state;
		const activeCount = ns.ROOM_KEYS.filter((key) =>
			s.autoLighting ? s.isNight : s.rooms[key],
		).length;
		const allLit = activeCount === ns.ROOM_KEYS.length;

		renderConnectionStatus(s);
		renderMasterControls(s, activeCount, allLit);
		renderAmbianceControls(s);
		renderRooms(s);
		renderRgbVisual("tamu", Boolean(s.rgbTamu), "rgb-tamu");
		renderRgbVisual("garasi", Boolean(s.rgbGarasi), "rgb-garasi");
		ns.renderClimateUI();
	};
})(window.AuraHome);
