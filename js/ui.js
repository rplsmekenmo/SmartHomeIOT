/**
 * Modul render antarmuka, jam, sapaan, status koneksi, dan notifikasi toast.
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
			accent:
				"border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/90 text-blue-950 dark:text-blue-100",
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

	function renderConnectionStatus(s) {
		const statusPill = document.getElementById("home-status-pill");
		const statusDot = document.getElementById("home-status-dot");
		const statusText = document.getElementById("home-status-text");
		if (!statusPill || !statusDot || !statusText) return;

		const configured =
			typeof ns.isCloudConfigured === "function" ? ns.isCloudConfigured() : Boolean(ns.BLYNK_CONFIG.token);
		const isOnline = typeof navigator === "undefined" || navigator.onLine !== false;

		if (!configured) {
			statusPill.className =
				"flex items-center gap-2 px-3 py-1.5 rounded-md bg-zinc-100 dark:bg-zinc-800 border border-[#E2DFD7] dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-medium transition-all";
			statusDot.className = "w-2 h-2 rounded-full bg-zinc-500";
			statusText.textContent = "Mode Simulasi Interaktif";
			return;
		}

		if (isOnline && s.hardwareOnline === true) {
			statusPill.className =
				"flex items-center gap-2 px-3 py-1.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-medium transition-all";
			statusDot.className = "w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400 animate-pulse";
			statusText.textContent = "Rumah Terhubung";
		} else if (isOnline) {
			statusPill.className =
				"flex items-center gap-2 px-3 py-1.5 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-medium transition-all";
			statusDot.className = "w-2 h-2 rounded-full bg-amber-500";
			statusText.textContent = "ESP32 Offline • Standby";
		} else {
			statusPill.className =
				"flex items-center gap-2 px-3 py-1.5 rounded-md bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs font-medium transition-all";
			statusDot.className = "w-2 h-2 rounded-full bg-amber-500";
			statusText.textContent = "Offline • Mode Lokal";
		}
	}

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
			allLightsSub.textContent = "Seluruh ruangan menyala";
			allLightsSub.className = "text-[11px] font-medium text-amber-800 dark:text-amber-300";
		} else {
			allLightsBox.className =
				"flex items-center justify-between gap-4 bg-[#F8F7F3] dark:bg-zinc-800/70 border border-[#E2DFD7] dark:border-zinc-700 px-4 py-3 rounded-xl transition-all";
			allLightsIcon.className =
				"w-9 h-9 rounded-lg bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-400 transition-all";
			allLightsTitle.textContent = "Semua Lampu";
			allLightsTitle.className = "text-xs font-semibold text-zinc-900 dark:text-zinc-100";
			allLightsSub.textContent =
				activeCount > 0
					? `${activeCount} dari 5 area menyala`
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
			autoSubtitle.textContent = s.isNight
				? "Gelap • Semua lampu aktif"
				: "Terang • Semua lampu padam";
			autoSubtitle.className = "text-[11px] font-medium text-blue-700 dark:text-blue-300";
			autoLightsIcon.className =
				"w-9 h-9 rounded-lg bg-blue-100 dark:bg-blue-900/50 border border-blue-200 dark:border-blue-800 flex items-center justify-center text-blue-700 dark:text-blue-300 transition-all";
		} else {
			autoBox.className =
				"flex items-center justify-between gap-4 bg-[#F8F7F3] dark:bg-zinc-800/70 border border-[#E2DFD7] dark:border-zinc-700 px-4 py-3 rounded-xl transition-all";
			autoBadge.classList.add("hidden");
			autoSubtitle.textContent = "Kontrol manual aktif";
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

			// Switch Card
			const inputEl = document.getElementById(`input-${key}`);
			const cardEl = document.getElementById(`switch-card-${key}`);
			const iconEl = document.getElementById(`switch-icon-${key}`);
			const statusEl = document.getElementById(`switch-status-${key}`);

			inputEl.checked = isLit;
			inputEl.disabled = isAuto;

			if (isLit) {
				cardEl.className =
					"rounded-xl bg-amber-50/75 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-700 p-4 flex items-center justify-between transition-all";
				iconEl.className =
					"w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/50 border border-amber-300 dark:border-amber-700 flex items-center justify-center text-amber-700 dark:text-amber-300 transition-all shrink-0";
				statusEl.textContent = isAuto
					? "Otomatis • Menyala"
					: key === "garasi"
						? "2 Lampu • Menyala"
						: "Menyala";
				statusEl.className = "text-xs font-medium text-amber-700 dark:text-amber-300";
			} else {
				cardEl.className =
					"rounded-xl bg-[#FAF9F5] dark:bg-zinc-800/60 border border-[#E2DFD7] dark:border-zinc-700 p-4 flex items-center justify-between transition-all";
				iconEl.className =
					"w-10 h-10 rounded-lg bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-400 transition-all shrink-0";
				statusEl.textContent = isAuto
					? "Otomatis • Mati"
					: key === "garasi"
						? "2 Lampu • Mati"
						: "Mati";
				statusEl.className = "text-xs text-zinc-500 dark:text-zinc-400";
			}

			if (isAuto) cardEl.classList.add("opacity-70");
			else cardEl.classList.remove("opacity-70");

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

	function updateAmbientVisual(roomId, isOn, controlPrefix) {
		const mapCard = document.getElementById(`room-${roomId}`);
		const mapAmbientIcon = document.getElementById(`icon-ambient-${roomId}`);
		const switchCard = document.getElementById(`switch-card-${controlPrefix}`);
		const switchIcon = document.getElementById(`switch-icon-${controlPrefix}`);
		const switchStatus = document.getElementById(`switch-status-${controlPrefix}`);
		const switchInput = document.getElementById(`input-${controlPrefix}`);

		if (!switchInput) return;
		switchInput.checked = isOn;

		if (isOn) {
			if (mapCard) mapCard.classList.add("ambient-on");
			if (mapAmbientIcon) {
				mapAmbientIcon.setAttribute("class", "w-4 h-4 ambient-icon-on transition-colors");
			}
			switchCard.className =
				"rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-300 dark:border-sky-800 p-4 flex items-center justify-between transition-all ambient-on";
			switchIcon.className =
				"w-10 h-10 rounded-lg bg-sky-100/80 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 flex items-center justify-center ambient-icon-on transition-all shrink-0";
			switchStatus.textContent = "Menyala • Warna Ambient";
			switchStatus.className = "text-xs font-medium text-blue-700 dark:text-blue-400";
		} else {
			if (mapCard) mapCard.classList.remove("ambient-on");
			if (mapAmbientIcon) {
				mapAmbientIcon.setAttribute("class", "w-4 h-4 text-zinc-300 dark:text-zinc-600 transition-colors");
			}
			switchCard.className =
				"rounded-xl bg-[#FAF9F5] dark:bg-zinc-800/60 border border-[#E2DFD7] dark:border-zinc-700 p-4 flex items-center justify-between transition-all";
			switchIcon.className =
				"w-10 h-10 rounded-lg bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-400 transition-all shrink-0";
			switchStatus.textContent = "Mati";
			switchStatus.className = "text-xs text-zinc-500 dark:text-zinc-400";
		}
	}

	function renderAmbientRGB(s) {
		updateAmbientVisual("tamu", Boolean(s.rgbTamu), "rgb-tamu");
		updateAmbientVisual("garasi", Boolean(s.rgbGarasi), "rgb-garasi");
	}

	function renderDoorbell(s) {
		const bellBtn = document.getElementById("btn-doorbell");
		const bellBtnLabel = document.getElementById("btn-doorbell-label");
		const bellCard = document.getElementById("bell-status-card");
		const bellCircle = document.getElementById("bell-icon-circle");
		const bellText = document.getElementById("bell-status-text");
		const wave1 = document.getElementById("bell-wave-1");
		const wave2 = document.getElementById("bell-wave-2");

		if (s.doorbellActive) {
			if (bellBtn) {
				bellBtn.classList.add("ring-4", "ring-blue-500/30");
			}
			if (bellBtnLabel) {
				bellBtnLabel.textContent = "Ding-Dong! Berbunyi...";
			}
			if (bellCard) {
				bellCard.className =
					"mt-4 p-2.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-300 dark:border-blue-800 flex items-center gap-2.5 transition-all";
			}
			if (bellCircle) {
				bellCircle.className =
					"relative z-10 w-8 h-8 rounded-md bg-blue-600 flex items-center justify-center text-white shrink-0 transition-all";
			}
			if (bellText) {
				bellText.textContent = "Berbunyi!";
				bellText.className = "text-[11px] font-semibold text-blue-700 dark:text-blue-300 truncate";
			}
			if (wave1) wave1.classList.remove("hidden");
			if (wave2) wave2.classList.remove("hidden");
		} else {
			if (bellBtn) {
				bellBtn.classList.remove("ring-4", "ring-blue-500/30");
			}
			if (bellBtnLabel) {
				bellBtnLabel.textContent = "Bunyikan Bel Rumah";
			}
			if (bellCard) {
				bellCard.className =
					"mt-4 p-2.5 rounded-lg bg-[#F8F7F3] dark:bg-zinc-800/80 border border-[#E2DFD7] dark:border-zinc-700 flex items-center gap-2.5 transition-all";
			}
			if (bellCircle) {
				bellCircle.className =
					"relative z-10 w-8 h-8 rounded-md bg-white dark:bg-zinc-900 border border-[#E2DFD7] dark:border-zinc-700 flex items-center justify-center text-zinc-500 dark:text-zinc-400 shrink-0 transition-all";
			}
			if (bellText) {
				bellText.textContent = "Siaga";
				bellText.className = "text-[11px] text-zinc-500 dark:text-zinc-400 truncate";
			}
			if (wave1) wave1.classList.add("hidden");
			if (wave2) wave2.classList.add("hidden");
		}
	}

	ns.renderUI = function () {
		const s = ns.state;
		const activeCount = ns.ROOM_KEYS.filter((key) =>
			s.autoLighting ? s.isNight : s.rooms[key],
		).length;
		const allLit = activeCount === ns.ROOM_KEYS.length;

		renderConnectionStatus(s);
		renderMasterSwitches(s, activeCount, allLit);
		renderAmbianceControls(s);
		renderRooms(s);
		renderAmbientRGB(s);
		renderDoorbell(s);
	};
})(window.AuraHome);
