/**
 * Modul sinkronisasi background dengan Blynk Cloud API (V0 - V11).
 * Dilengkapi pengamanan Anti-Konflik Polling (pollSeq, activePollId, AbortController)
 * dan Per-Pin Lock untuk mencegah state flicker saat user berinteraksi.
 */
(function (ns) {
	const PIN_LOCK_MS = 5000;
	const FETCH_TIMEOUT_MS = 5000;
	const pinLocks = {};
	let pollSeq = 0;
	let activePollId = 0;
	let pollAbortController = null;
	let remoteDoorbellHandled = false;

	function lockPins(pins) {
		const expiresAt = Date.now() + PIN_LOCK_MS;
		pins.forEach((pin) => {
			if (pin) pinLocks[pin] = expiresAt;
		});
		pollSeq += 1;
	}

	ns.lockPin = function (pin) {
		if (pin) lockPins([pin]);
	};

	function isUnlocked(pin) {
		return Date.now() > (pinLocks[pin] || 0);
	}

	function isStalePoll(seqAtStart, currentPollId) {
		return seqAtStart !== pollSeq || currentPollId !== activePollId;
	}

	async function fetchWithTimeout(url, externalSignal) {
		const controller = new AbortController();
		const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

		const onExternalAbort = () => controller.abort();
		if (externalSignal) {
			if (externalSignal.aborted) {
				clearTimeout(timeoutId);
				controller.abort();
			} else {
				externalSignal.addEventListener("abort", onExternalAbort, { once: true });
			}
		}

		try {
			return await fetch(url, {
				cache: "no-store",
				signal: controller.signal,
			});
		} finally {
			clearTimeout(timeoutId);
			if (externalSignal) {
				externalSignal.removeEventListener("abort", onExternalAbort);
			}
		}
	}

	ns.syncPinToCloud = async function (pin, value) {
		if (!pin) return false;
		lockPins([pin]);
		if (typeof ns.isCloudConfigured === "function" && !ns.isCloudConfigured()) {
			return false;
		}
		const { token, server } = ns.BLYNK_CONFIG;
		if (!token) return false;

		try {
			const res = await fetchWithTimeout(
				`https://${server}/external/api/update?token=${encodeURIComponent(token)}&${encodeURIComponent(pin)}=${encodeURIComponent(value)}`,
			);
			return res.ok;
		} catch (e) {
			// Sinkronisasi berjalan silent di background
			return false;
		}
	};

	ns.syncBatchToCloud = async function (pinValues) {
		const entries = Object.entries(pinValues);
		if (entries.length === 0) return false;
		lockPins(entries.map(([pin]) => pin));

		if (typeof ns.isCloudConfigured === "function" && !ns.isCloudConfigured()) {
			return false;
		}
		const { token, server } = ns.BLYNK_CONFIG;
		if (!token) return false;

		try {
			const query = entries
				.map(
					([pin, val]) =>
						`${encodeURIComponent(pin)}=${encodeURIComponent(val)}`,
				)
				.join("&");
			const res = await fetchWithTimeout(
				`https://${server}/external/api/batch/update?token=${encodeURIComponent(token)}&${query}`,
			);
			return res.ok;
		} catch (e) {
			// Sinkronisasi berjalan silent di background
			return false;
		}
	};

	ns.syncAllRoomsToCloud = function (value) {
		const p = ns.PIN_MAP;
		return ns.syncBatchToCloud({
			[p.autoLighting]: 0,
			[p.kamar1]: value,
			[p.kamar2]: value,
			[p.dapur]: value,
			[p.tamu]: value,
			[p.garasi]: value,
		});
	};

	ns.pollCloudData = async function () {
		if (typeof ns.isCloudConfigured === "function" && !ns.isCloudConfigured()) {
			return;
		}
		if (typeof navigator !== "undefined" && navigator.onLine === false) {
			return;
		}
		const { token, server } = ns.BLYNK_CONFIG;
		if (!token) return;

		if (pollAbortController) {
			pollAbortController.abort();
		}
		pollAbortController = new AbortController();
		const signal = pollAbortController.signal;

		const seqAtStart = pollSeq;
		const currentPollId = ++activePollId;

		try {
			const encodedToken = encodeURIComponent(token);
			const [pinsRes, hwRes] = await Promise.all([
				fetchWithTimeout(
					`https://${server}/external/api/get?token=${encodedToken}&V0&V1&V2&V3&V4&V5&V6&V7&V8&V9&V10&V11`,
					signal,
				),
				fetchWithTimeout(
					`https://${server}/external/api/isHardwareConnected?token=${encodedToken}`,
					signal,
				).catch(() => null),
			]);

			// Abaikan hasil polling jika user baru saja mengubah state atau ada poll yang lebih baru
			if (isStalePoll(seqAtStart, currentPollId)) return;

			const s = ns.state;
			if (hwRes && hwRes.ok) {
				const hwText = (await hwRes.text()).trim().toLowerCase();
				if (isStalePoll(seqAtStart, currentPollId)) return;
				s.hardwareOnline = hwText === "true";
			} else if (hwRes) {
				s.hardwareOnline = false;
			}

			if (!pinsRes.ok) {
				ns.renderUI();
				return;
			}

			const data = await pinsRes.json();
			if (isStalePoll(seqAtStart, currentPollId)) return;

			const p = ns.PIN_MAP;

			if (isUnlocked(p.autoLighting) && data.V0 !== undefined) {
				s.autoLighting = Number(data.V0) === 1;
			}
			if (isUnlocked(p.kamar1) && data.V1 !== undefined) {
				s.rooms.kamar1 = Number(data.V1) === 1;
			}
			if (isUnlocked(p.kamar2) && data.V2 !== undefined) {
				s.rooms.kamar2 = Number(data.V2) === 1;
			}
			if (isUnlocked(p.dapur) && data.V3 !== undefined) {
				s.rooms.dapur = Number(data.V3) === 1;
			}
			if (isUnlocked(p.tamu) && data.V4 !== undefined) {
				s.rooms.tamu = Number(data.V4) === 1;
			}
			if (isUnlocked(p.garasi) && data.V5 !== undefined) {
				s.rooms.garasi = Number(data.V5) === 1;
			}
			if (isUnlocked(p.rgbTamu) && data.V6 !== undefined) {
				s.rgbTamu = Number(data.V6) === 1;
			}
			if (isUnlocked(p.rgbGarasi) && data.V7 !== undefined) {
				s.rgbGarasi = Number(data.V7) === 1;
			}

			if (isUnlocked(p.doorbell) && data.V8 !== undefined) {
				if (Number(data.V8) === 1) {
					if (!remoteDoorbellHandled) {
						remoteDoorbellHandled = true;
						if (typeof ns.triggerDoorbellFeedback === "function") {
							ns.triggerDoorbellFeedback("Bel rumah berbunyi");
						}
					}
					ns.syncPinToCloud(p.doorbell, 0).then((ok) => {
						if (ok) remoteDoorbellHandled = false;
					});
				} else {
					remoteDoorbellHandled = false;
				}
			}

			if (isUnlocked(p.temp) && data.V9 !== undefined) {
				const parsedTemp = parseFloat(data.V9);
				if (!Number.isNaN(parsedTemp) && Number.isFinite(parsedTemp)) {
					s.temp = parsedTemp;
				}
			}

			if (isUnlocked(p.humidity) && data.V10 !== undefined) {
				const parsedHumidity = parseFloat(data.V10);
				if (!Number.isNaN(parsedHumidity) && Number.isFinite(parsedHumidity)) {
					s.humidity = Math.round(parsedHumidity);
				}
			}

			if (isUnlocked(p.threshold) && data.V11 !== undefined) {
				const parsedThreshold = parseInt(data.V11, 10);
				if (
					!Number.isNaN(parsedThreshold) &&
					parsedThreshold >= 20 &&
					parsedThreshold <= 50
				) {
					s.threshold = parsedThreshold;
				}
			}

			ns.renderUI();
		} catch (e) {
			// Abaikan error jaringan sementara atau abort saat polling
		}
	};
})(window.AuraHome);
