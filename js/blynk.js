/**
 * Modul sinkronisasi background dengan Blynk Cloud API.
 */
(function (ns) {
	ns.syncPinToCloud = async function (pin, value) {
		const { token, server } = ns.BLYNK_CONFIG;
		if (!token) return;
		try {
			await fetch(
				`https://${server}/external/api/update?token=${encodeURIComponent(token)}&${pin}=${encodeURIComponent(value)}`,
			);
		} catch (e) {
			// Sinkronisasi berjalan silent di background
		}
	};

	ns.syncAllRoomsToCloud = async function (value) {
		const { token, server } = ns.BLYNK_CONFIG;
		if (!token) return;
		try {
			await fetch(
				`https://${server}/external/api/batch/update?token=${encodeURIComponent(token)}&V0=0&V1=${value}&V2=${value}&V3=${value}&V4=${value}&V5=${value}`,
			);
		} catch (e) {
			// Sinkronisasi berjalan silent di background
		}
	};

	ns.pollCloudData = async function () {
		const { token, server } = ns.BLYNK_CONFIG;
		if (!token) return;
		try {
			const res = await fetch(
				`https://${server}/external/api/get?token=${encodeURIComponent(token)}&V0&V1&V2&V3&V4&V5&V6&V7&V8&V10`,
			);
			if (!res.ok) return;
			const data = await res.json();

			const s = ns.state;
			s.autoLighting = Number(data.V0) === 1;
			s.rooms.kamar1 = Number(data.V1) === 1;
			s.rooms.kamar2 = Number(data.V2) === 1;
			s.rooms.dapur = Number(data.V3) === 1;
			s.rooms.tamu = Number(data.V4) === 1;
			s.rooms.garasi = Number(data.V5) === 1;

			if (data.V6 !== undefined) s.temperature = Math.round(Number(data.V6));
			if (data.V7 !== undefined) s.humidity = Math.round(Number(data.V7));
			if (data.V8 !== undefined) s.tempLimit = Math.round(Number(data.V8));
			s.ambientRGB = Number(data.V10) === 1;

			ns.renderUI();
		} catch (e) {
			// Abaikan error jaringan sementara saat polling
		}
	};
})(window.AuraHome);
