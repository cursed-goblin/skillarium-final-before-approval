/**
 * About Us interactions: scroll reveal, jump nav, tabs, value cards, accordion
 */
(function () {
	"use strict";

	function qs(sel, root) {
		return (root || document).querySelector(sel);
	}
	function qsa(sel, root) {
		return Array.prototype.slice.call((root || document).querySelectorAll(sel));
	}

	/* Scroll reveal */
	function initReveal() {
		var nodes = qsa(".sk-reveal");
		if (!nodes.length) return;

		if (!("IntersectionObserver" in window)) {
			nodes.forEach(function (n) {
				n.classList.add("is-visible");
			});
			return;
		}

		var io = new IntersectionObserver(
			function (entries) {
				entries.forEach(function (entry) {
					if (entry.isIntersecting) {
						entry.target.classList.add("is-visible");
						io.unobserve(entry.target);
					}
				});
			},
			{ threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
		);

		nodes.forEach(function (n) {
			io.observe(n);
		});
	}

	/* Smooth jump nav + active section */
	function initJumpNav() {
		var buttons = qsa(".about-jump-btn");
		if (!buttons.length) return;

		buttons.forEach(function (btn) {
			btn.addEventListener("click", function () {
				var target = qs(btn.getAttribute("data-target"));
				if (!target) return;
				var top = target.getBoundingClientRect().top + window.pageYOffset - 100;
				window.scrollTo({ top: top, behavior: "smooth" });
			});
		});

		var sections = buttons
			.map(function (b) {
				return qs(b.getAttribute("data-target"));
			})
			.filter(Boolean);

		function setActive() {
			var y = window.pageYOffset + 130;
			var current = sections[0];
			sections.forEach(function (sec) {
				if (sec.offsetTop <= y) current = sec;
			});
			if (!current) return;
			buttons.forEach(function (b) {
				b.classList.toggle("is-active", b.getAttribute("data-target") === "#" + current.id);
			});
		}

		window.addEventListener("scroll", setActive, { passive: true });
		setActive();
	}

	/* Vision / Mission tabs (legacy) */
	function initTabs() {
		var tabs = qsa(".about-tab");
		if (!tabs.length) return;

		tabs.forEach(function (tab) {
			tab.addEventListener("click", function () {
				var id = tab.getAttribute("data-tab");
				tabs.forEach(function (t) {
					t.classList.toggle("is-active", t === tab);
				});
				qsa(".about-tab-panel").forEach(function (panel) {
					panel.classList.toggle("is-active", panel.id === "tab-" + id);
				});
			});
		});
	}

	/* Vision spotlight: pointer shine + force visible class */
	function initVmSpotlight() {
		var spot = qs(".about-vm-spotlight");
		if (!spot) return;

		/* ensure reveal class works even if already in view */
		function show() {
			spot.classList.add("is-visible");
		}
		if (!("IntersectionObserver" in window)) {
			show();
		} else {
			var io = new IntersectionObserver(
				function (entries) {
					entries.forEach(function (e) {
						if (e.isIntersecting) {
							show();
							io.unobserve(spot);
						}
					});
				},
				{ threshold: 0.18 }
			);
			io.observe(spot);
		}

		/* lightweight card tilt (desktop only) */
		if (window.matchMedia && window.matchMedia("(hover: hover)").matches) {
			qsa("[data-vm-card]", spot).forEach(function (card) {
				card.addEventListener("pointermove", function (e) {
					var r = card.getBoundingClientRect();
					var x = (e.clientX - r.left) / r.width - 0.5;
					var y = (e.clientY - r.top) / r.height - 0.5;
					card.style.transform =
						"translateY(-8px) perspective(800px) rotateY(" +
						(x * 6).toFixed(2) +
						"deg) rotateX(" +
						(-y * 6).toFixed(2) +
						"deg)";
				});
				card.addEventListener("pointerleave", function () {
					card.style.transform = "";
				});
			});
		}
	}

	/* Value cards expand on click */
	function initValueCards() {
		var cards = qsa(".about-card-interactive");
		if (!cards.length) return;

		cards.forEach(function (card) {
			card.addEventListener("click", function () {
				var open = card.classList.contains("is-open");
				// optional: only one open at a time for focus
				cards.forEach(function (c) {
					c.classList.remove("is-open");
				});
				if (!open) card.classList.add("is-open");
			});
		});
	}

	/* Why choose accordion */
	function initChooseAccordion() {
		var items = qsa(".about-choose-item");
		if (!items.length) return;

		items.forEach(function (item) {
			var head = qs(".about-choose-head", item);
			if (!head) return;
			head.addEventListener("click", function () {
				var open = item.classList.contains("is-open");
				items.forEach(function (i) {
					i.classList.remove("is-open");
					var h = qs(".about-choose-head", i);
					if (h) h.setAttribute("aria-expanded", "false");
				});
				if (!open) {
					item.classList.add("is-open");
					head.setAttribute("aria-expanded", "true");
				}
			});
		});
	}

	/* Magnetic hover on promise CTA */
	function initCtaMagnet() {
		var cta = qs(".about-cta");
		if (!cta) return;
		cta.addEventListener("mousemove", function (e) {
			var r = cta.getBoundingClientRect();
			var x = e.clientX - r.left - r.width / 2;
			var y = e.clientY - r.top - r.height / 2;
			cta.style.transform = "translate(" + x * 0.08 + "px," + y * 0.08 + "px)";
		});
		cta.addEventListener("mouseleave", function () {
			cta.style.transform = "";
		});
	}

	function boot() {
		initReveal();
		initJumpNav();
		initTabs();
		initVmSpotlight();
		initValueCards();
		initChooseAccordion();
		initCtaMagnet();
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", boot);
	} else {
		boot();
	}
})();
