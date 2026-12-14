/**
 * Konfigurasi koneksi Blynk Cloud, pemetaan pin virtual (V0 - V11), dan state awal rumah.
 */
window.AuraHome = window.AuraHome || {};

window.AuraHome.BLYNK_CONFIG = {
	token: "c66Lq4yRhCF_flO5FwmCQtC6rbnkSTDa",
	server: "sgp1.blynk.cloud",
};

window.AuraHome.PIN_MAP = {
	autoLighting: "V0",
	kamar1: "V1",
	kamar2: "V2",
	dapur: "V3",
	tamu: "V4",
	garasi: "V5",
	rgbTamu: "V6",
	rgbGarasi: "V7",
	doorbell: "V8",
	temp: "V9",
	humidity: "V10",
	threshold: "V11",
};

window.AuraHome.ROOM_KEYS = ["kamar1", "kamar2", "dapur", "tamu", "garasi"];

window.AuraHome.state = {
	autoLighting: false,
	isNight: false, // Simulasi gelap di Kamar 1
	rooms: {
		kamar1: false,
		kamar2: false,
		dapur: false,
		tamu: false,
		garasi: false,
	},
	rgbTamu: false,
	rgbGarasi: false,
	temp: 28.0,
	humidity: 62,
	threshold: 35,
	soundEnabled: true,
	doorbellActive: false,
	hardwareOnline: false,
};

window.AuraHome.isCloudConfigured = function () {
	const token =
		window.AuraHome.BLYNK_CONFIG && window.AuraHome.BLYNK_CONFIG.token;
	return Boolean(
		typeof token === "string" &&
			token.trim() !== "" &&
			token.trim() !== "ISI_AUTH_TOKEN_KAMU",
	);
};
