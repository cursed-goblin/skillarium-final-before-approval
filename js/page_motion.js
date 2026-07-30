/**
 * Scroll reveal + small UI helpers for secondary pages
 */
(function () {
	"use strict";

	function initReveal() {
		var nodes = document.querySelectorAll(".sk-reveal");
		if (!nodes.length) return;
		if (!("IntersectionObserver" in window)) {
			nodes.forEach(function (n) {
				n.classList.add("is-visible");
			});
			return;
		}
		var io = new IntersectionObserver(
			function (entries) {
				entries.forEach(function (e) {
					if (e.isIntersecting) {
						e.target.classList.add("is-visible");
						io.unobserve(e.target);
					}
				});
			},
			{ threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
		);
		nodes.forEach(function (n) {
			io.observe(n);
		});
	}

	function initContactForm() {
		var form = document.getElementById("skillarium_contact_form");
		if (!form) return;
		form.addEventListener("submit", function (e) {
			// Prefer opening mail client with fields
			var name = (document.getElementById("contact_form_name") || {}).value || "";
			var email = (document.getElementById("contact_form_email") || {}).value || "";
			var message = (document.getElementById("contact_form_message") || {}).value || "";
			if (!name || !email || !message) return; // let HTML5 validation handle
			e.preventDefault();
			var subject = encodeURIComponent("Skillarium enquiry from " + name);
			var body = encodeURIComponent(
				"Name: " + name + "\nEmail: " + email + "\n\n" + message
			);
			window.location.href = "mailto:Skillarium.academy@gmail.com?subject=" + subject + "&body=" + body;
		});
	}

	function boot() {
		initReveal();
		initContactForm();
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", boot);
	} else {
		boot();
	}
})();
