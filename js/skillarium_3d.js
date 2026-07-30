/**
 * Skillarium motion helpers for Lottie figures.
 * Lottie-player web component does the heavy lifting;
 * this only improves hover play/pause feel where supported.
 */
(function () {
	"use strict";

	function enhanceCard(player) {
		if (!player || !player.addEventListener) return;
		var host = player.closest(".sk-lottie-card") || player.parentElement;
		if (!host) return;

		host.addEventListener("mouseenter", function () {
			try {
				if (typeof player.setSpeed === "function") player.setSpeed(1.25);
				if (typeof player.play === "function") player.play();
			} catch (e) {}
		});
		host.addEventListener("mouseleave", function () {
			try {
				if (typeof player.setSpeed === "function") player.setSpeed(1);
			} catch (e) {}
		});
	}

	function boot() {
		var players = document.querySelectorAll("lottie-player");
		for (var i = 0; i < players.length; i++) enhanceCard(players[i]);
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", boot);
	} else {
		boot();
	}
})();
