/**
 * Lightweight reactive layer — low RAM / low CPU
 * Removed: orbs, custom cursor, 3D tilt, RAF loops, magnetic buttons,
 * ripples, ambient glow, section depth, image fade, shimmer, parallax.
 * Kept: scroll progress, header state, simple reveal, back-to-top.
 */
(function () {
	"use strict";

	var reduce =
		window.matchMedia &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches;

	var scrollTicking = false;

	function onScroll(fn) {
		window.addEventListener(
			"scroll",
			function () {
				if (scrollTicking) return;
				scrollTicking = true;
				requestAnimationFrame(function () {
					fn();
					scrollTicking = false;
				});
			},
			{ passive: true }
		);
	}

	function initScrollProgress() {
		if (reduce) return;
		if (document.querySelector(".sk-scroll-progress")) return;
		var bar = document.createElement("div");
		bar.className = "sk-scroll-progress";
		bar.setAttribute("aria-hidden", "true");
		document.body.appendChild(bar);

		function tick() {
			var doc = document.documentElement;
			var max = doc.scrollHeight - window.innerHeight;
			var p = max > 0 ? (window.scrollY / max) * 100 : 0;
			if (p < 0) p = 0;
			if (p > 100) p = 100;
			bar.style.width = p + "%";
		}
		onScroll(tick);
		tick();
	}

	function initHeader() {
		var header = document.querySelector(".header");
		if (!header) return;
		function tick() {
			if (window.scrollY > 24) {
				header.classList.add("sk-rx-scrolled", "scrolled");
			} else {
				header.classList.remove("sk-rx-scrolled");
			}
		}
		onScroll(tick);
		tick();
	}

	function autoTag() {
		/* Tag fewer nodes — only real cards / titles */
		var cards =
			".card, .course-slide-card, .course-mini, .news_post, .hero_box, .service_item, .icon_box, .about-card, .about-tab-card, .about-choose-item";
		document.querySelectorAll(cards).forEach(function (el) {
			if (el.closest(".sk-rx-card") && !el.classList.contains("sk-rx-card")) return;
			el.classList.add("sk-rx-card");
		});

		document
			.querySelectorAll(".section_title, .card, .course-slide-card, .news_post, .hero_box, .about-section")
			.forEach(function (el) {
				el.classList.add("sk-rx-reveal");
			});

		document
			.querySelectorAll(
				".button a, .button_1, .button_color_1 a, .register_button a, .contact_send_btn, .newsletter_submit_btn"
			)
			.forEach(function (el) {
				el.classList.add("sk-rx-btn");
			});
	}

	function initReveal() {
		var nodes = document.querySelectorAll(".sk-rx-reveal, .sk-reveal");
		if (!nodes.length) return;

		if (reduce || !("IntersectionObserver" in window)) {
			for (var i = 0; i < nodes.length; i++) {
				nodes[i].classList.add("is-in", "is-visible");
			}
			return;
		}

		var io = new IntersectionObserver(
			function (entries) {
				for (var i = 0; i < entries.length; i++) {
					if (entries[i].isIntersecting) {
						entries[i].target.classList.add("is-in", "is-visible");
						io.unobserve(entries[i].target);
					}
				}
			},
			{ threshold: 0.1, rootMargin: "0px 0px -20px 0px" }
		);

		for (var j = 0; j < nodes.length; j++) {
			var n = nodes[j];
			var r = n.getBoundingClientRect();
			if (r.top < window.innerHeight && r.bottom > 0) {
				n.classList.add("is-in", "is-visible");
			} else {
				io.observe(n);
			}
		}
	}

	function initBackToTop() {
		if (reduce) return;
		if (document.querySelector(".sk-rx-top")) return;
		var btn = document.createElement("button");
		btn.className = "sk-rx-top";
		btn.type = "button";
		btn.setAttribute("aria-label", "Back to top");
		btn.textContent = "↑";
		document.body.appendChild(btn);

		function tick() {
			if (window.scrollY > 500) btn.classList.add("is-show");
			else btn.classList.remove("is-show");
		}
		onScroll(tick);
		tick();
		btn.addEventListener("click", function () {
			window.scrollTo(0, 0);
		});
	}

	
	/* Hero background videos — ensure autoplay after load */
	function initHeroVideos() {
		var vids = document.querySelectorAll(".sk-hero-video-el");
		if (!vids.length) return;
		var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		vids.forEach(function (v) {
			if (reduce) {
				v.pause();
				v.removeAttribute("autoplay");
				return;
			}
			v.muted = true;
			v.playsInline = true;
			var p = v.play();
			if (p && typeof p.catch === "function") {
				p.catch(function () {
					/* autoplay blocked — stay silent */
				});
			}
		});
	}
	function boot() {
		autoTag();
		initScrollProgress();
		initHeader();
		initReveal();
		initBackToTop();
		initHeroVideos();
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", boot);
	} else {
		boot();
	}
})();
