/**
 * Konfigurasi koneksi Blynk Cloud, pemetaan pin virtual, dan state awal rumah.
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
	temperature: "V6",
	humidity: "V7",
	tempLimit: "V8",
	doorbell: "V9",
	ambientRGB: "V10",
};

window.AuraHome.ROOM_KEYS = ["kamar1", "kamar2", "dapur", "tamu", "garasi"];

window.AuraHome.state = {
	autoLighting: false,
	isNight: false,
	rooms: {
		kamar1: false,
		kamar2: false,
		dapur: false,
		tamu: false,
		garasi: false,
	},
	ambientRGB: false,
	temperature: 28,
	humidity: 62,
	tempLimit: 35,
	soundEnabled: true,
	isAlertActive: false,
};
