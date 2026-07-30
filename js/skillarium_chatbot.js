/**
 * Skillarium site-wide Gemini chatbot
 */
(function () {
	"use strict";

	var SYSTEM_CONTEXT =
		"You are Skillarium Assistant, a helpful chatbot for Skillarium Academy " +
		"(Thrissur, Kerala, India — Unity Building, Kuriachira, Anchery; phone +91 80868 69670, email Skillarium.academy@gmail.com). " +
		"Skillarium offers career pathways in Engineering (CSE, AI & Data Science, Mechanical, Civil, Electrical, ECE, Biotech, Biomedical, Chemical, Aerospace, Robotics, Environmental, Automobile, Industrial, Renewable Energy), " +
		"Law (BA LL.B., BBA LL.B., B.Sc. LL.B., B.Tech LL.B.), Administration & Civil Services (UPSC, State PSC, banking, police, defence, SSC, etc.), and Medicine (Allopathy, Ayurveda). " +
		"They run awareness projects (government, teachers, AI, cyber fraud, SACHET, cyber crime reporting, CSAI). " +
		"Answer clearly and briefly. If unsure about fees or admissions dates, suggest contacting Skillarium. " +
		"Do not invent private student data. Stay friendly and professional.";

	var history = [];

	function cfg() {
		return window.SKILLARIUM_GEMINI || {};
	}

	function botSvg() {
		return (
			'<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
			'<rect x="14" y="18" width="36" height="28" rx="10" fill="white" fill-opacity="0.95"/>' +
			'<circle cx="26" cy="32" r="3.5" fill="#635bff">' +
			'<animate attributeName="cy" values="32;30;32" dur="1.6s" repeatCount="indefinite"/></circle>' +
			'<circle cx="38" cy="32" r="3.5" fill="#635bff">' +
			'<animate attributeName="cy" values="32;30;32" dur="1.6s" begin="0.2s" repeatCount="indefinite"/></circle>' +
			'<path d="M28 40c2 2 6 2 8 0" stroke="#4b45c6" stroke-width="2" stroke-linecap="round"/>' +
			'<rect x="29" y="8" width="6" height="10" rx="3" fill="white"/>' +
			'<circle cx="32" cy="8" r="3" fill="#00d4aa">' +
			'<animate attributeName="r" values="2.5;3.5;2.5" dur="1.4s" repeatCount="indefinite"/></circle>' +
			'<rect x="10" y="28" width="5" height="10" rx="2.5" fill="white" fill-opacity="0.9"/>' +
			'<rect x="49" y="28" width="5" height="10" rx="2.5" fill="white" fill-opacity="0.9"/>' +
			"</svg>"
		);
	}

	function ensureWidget() {
		if (document.getElementById("sk-chat-root")) return;

		var root = document.createElement("div");
		root.id = "sk-chat-root";
		root.className = "sk-chat-root";
		root.innerHTML =
			'<div class="sk-chat-panel" role="dialog" aria-label="Skillarium chatbot" aria-hidden="true">' +
			'  <div class="sk-chat-header">' +
			'    <div class="sk-chat-header-icon">' +
			botSvg() +
			"</div>" +
			"    <div>" +
			"      <h3>Skillarium Assistant</h3>" +
			"      <p>Powered by Gemini · Ask anything</p>" +
			"    </div>" +
			'    <button type="button" class="sk-chat-close" aria-label="Close chat">×</button>' +
			"  </div>" +
			'  <div class="sk-chat-messages" id="sk-chat-messages"></div>' +
			'  <div class="sk-chat-quick" id="sk-chat-quick"></div>' +
			'  <form class="sk-chat-input-row" id="sk-chat-form">' +
			'    <input type="text" id="sk-chat-input" placeholder="Ask about courses, projects..." autocomplete="off" maxlength="2000" />' +
			'    <button type="submit" class="sk-chat-send" id="sk-chat-send">Send</button>' +
			"  </form>" +
			'  <div class="sk-chat-foot">Answers are AI-generated · Verify important details with Skillarium</div>' +
			"</div>" +
			'<button type="button" class="sk-chat-launcher" id="sk-chat-launcher" aria-label="Open Skillarium assistant">' +
			'  <span class="sk-chat-ring"></span>' +
			'  <span class="sk-chat-ring delay"></span>' +
			'  <span class="sk-chat-orb"></span>' +
			'  <span class="sk-chat-spark s1"></span>' +
			'  <span class="sk-chat-spark s2"></span>' +
			'  <span class="sk-chat-spark s3"></span>' +
			'  <span class="sk-chat-bot-face">' +
			botSvg() +
			"</span>" +
			'  <span class="sk-chat-badge">1</span>' +
			'  <span class="sk-chat-tip is-show">Ask me anything ✨</span>' +
			"</button>";

		document.body.appendChild(root);

		var launcher = document.getElementById("sk-chat-launcher");
		var closeBtn = root.querySelector(".sk-chat-close");
		var form = document.getElementById("sk-chat-form");
		var input = document.getElementById("sk-chat-input");

		// One tap opens, second tap minimizes (toggle)
		launcher.addEventListener("click", function () {
			var isOpen = root.classList.contains("is-open");
			toggle(!isOpen);
		});
		closeBtn.addEventListener("click", function () {
			toggle(false);
		});
		form.addEventListener("submit", function (e) {
			e.preventDefault();
			var q = (input.value || "").trim();
			if (!q) return;
			input.value = "";
			sendMessage(q);
		});

		// quick chips
		var chips = [
			"What courses do you offer?",
			"Where is Skillarium located?",
			"Tell me about Engineering pathways",
			"What awareness projects do you run?",
		];
		var quick = document.getElementById("sk-chat-quick");
		chips.forEach(function (c) {
			var b = document.createElement("button");
			b.type = "button";
			b.className = "sk-chat-chip";
			b.textContent = c;
			b.addEventListener("click", function () {
				sendMessage(c);
			});
			quick.appendChild(b);
		});

		// welcome
		addMsg(
			"bot",
			"Hi! I'm the Skillarium Assistant. Ask me about courses, pathways, projects, or how to contact the academy."
		);

		// hide tip after first open ever this session
		setTimeout(function () {
			var tip = root.querySelector(".sk-chat-tip");
			if (tip) tip.classList.remove("is-show");
		}, 6000);
	}

	function toggle(open) {
		var root = document.getElementById("sk-chat-root");
		if (!root) return;
		root.classList.toggle("is-open", open);
		var panel = root.querySelector(".sk-chat-panel");
		if (panel) panel.setAttribute("aria-hidden", open ? "false" : "true");
		var launcher = document.getElementById("sk-chat-launcher");
		if (launcher) {
			launcher.setAttribute("aria-label", open ? "Minimize chat" : "Open Skillarium assistant");
			launcher.setAttribute("aria-expanded", open ? "true" : "false");
			launcher.title = open ? "Minimize" : "Open chat";
		}
		if (open) {
			var badge = root.querySelector(".sk-chat-badge");
			if (badge) badge.style.display = "none";
			var input = document.getElementById("sk-chat-input");
			if (input) setTimeout(function () { input.focus(); }, 200);
		}
	}

	function addMsg(role, text, extraClass) {
		var box = document.getElementById("sk-chat-messages");
		if (!box) return null;
		var div = document.createElement("div");
		div.className = "sk-chat-msg " + role + (extraClass ? " " + extraClass : "");
		div.textContent = text;
		box.appendChild(div);
		box.scrollTop = box.scrollHeight;
		return div;
	}

	function addTyping() {
		var box = document.getElementById("sk-chat-messages");
		if (!box) return null;
		var div = document.createElement("div");
		div.className = "sk-chat-msg bot typing";
		div.innerHTML = "<i></i><i></i><i></i>";
		div.id = "sk-chat-typing";
		box.appendChild(div);
		box.scrollTop = box.scrollHeight;
		return div;
	}

	function removeTyping() {
		var t = document.getElementById("sk-chat-typing");
		if (t) t.remove();
	}

	function endpoint(model) {
		var c = cfg();
		if (c.endpoint) return c.endpoint;
		var m = model || c.model || "gemini-flash-latest";
		return (
			"https://generativelanguage.googleapis.com/v1beta/models/" +
			encodeURIComponent(m) +
			":generateContent?key=" +
			encodeURIComponent(c.apiKey || "")
		);
	}

	function modelList() {
		var c = cfg();
		var primary = c.model || "gemini-flash-latest";
		// Prefer config fallbacks; never force dead free-tier models like gemini-2.0-flash (limit:0)
		var fallbacks = c.fallbacks || ["gemini-flash-latest"];
		var list = [primary];
		fallbacks.forEach(function (m) {
			if (list.indexOf(m) === -1) list.push(m);
		});
		return list;
	}

	function friendlyError(status, data) {
		var raw = (data && data.error && data.error.message) || "";
		if (status === 429 || /quota|rate.?limit|exceeded/i.test(raw)) {
			var wait = 15;
			var m = raw.match(/retry in ([\d.]+)\s*s/i);
			if (m) wait = Math.ceil(parseFloat(m[1]));
			return (
				"I'm a bit busy right now (Gemini free-tier quota).\n\n" +
				"Please wait about " +
				wait +
				" seconds and try again.\n\n" +
				"If this keeps happening:\n" +
				"• Create a new key at https://aistudio.google.com/apikey\n" +
				"• Or enable billing / check free tier at https://ai.dev/rate-limit\n" +
				"• Make sure Generative Language API is enabled for the key's Google Cloud project"
			);
		}
		if (status === 400 || status === 403) {
			return (
				"Gemini rejected the API key or request.\n\n" +
				"Double-check js/gemini_config.js and create a fresh key at https://aistudio.google.com/apikey"
			);
		}
		if (raw) {
			// keep short
			return raw.length > 280 ? raw.slice(0, 280) + "…" : raw;
		}
		return "Request failed (" + status + "). Please try again.";
	}

	function parseRetryMs(raw) {
		var m = (raw || "").match(/retry in ([\d.]+)\s*s/i);
		if (m) return Math.ceil(parseFloat(m[1]) * 1000) + 400;
		return 0;
	}

	function buildContents(userText) {
		var contents = [];
		// keep last few turns
		var start = Math.max(0, history.length - 8);
		for (var i = start; i < history.length; i++) {
			contents.push(history[i]);
		}
		contents.push({ role: "user", parts: [{ text: userText }] });
		return contents;
	}

	function sendMessage(text) {
		var key = (cfg().apiKey || "").trim();
		addMsg("user", text);

		if (!key) {
			addMsg(
				"bot",
				"Gemini API key is not set yet.\n\n" +
					"1) Open https://aistudio.google.com/apikey\n" +
					"2) Create a free API key\n" +
					"3) Paste it into js/gemini_config.js as apiKey: \"YOUR_KEY\"\n" +
					"4) Refresh this page.\n\n" +
					"There is no shared public key — each project uses its own free Google AI Studio key.",
				"error"
			);
			return;
		}

		var sendBtn = document.getElementById("sk-chat-send");
		if (sendBtn) sendBtn.disabled = true;
		addTyping();

		var body = {
			systemInstruction: { parts: [{ text: SYSTEM_CONTEXT }] },
			contents: buildContents(text),
			generationConfig: {
				temperature: 0.7,
				maxOutputTokens: 1024,
			},
		};

		var models = modelList();
		var attempt = 0;
		var retried429 = false;

		function finishOk(reply) {
			removeTyping();
			history.push({ role: "user", parts: [{ text: text }] });
			history.push({ role: "model", parts: [{ text: reply }] });
			addMsg("bot", reply);
			if (sendBtn) sendBtn.disabled = false;
		}

		function finishErr(msg) {
			removeTyping();
			addMsg("bot", msg, "error");
			if (sendBtn) sendBtn.disabled = false;
		}

		function tryModel() {
			if (attempt >= models.length) {
				finishErr(
					"I couldn't reach Gemini right now.\n\n" +
						"Your free-tier quota may be used up or the project has limit: 0 for some models.\n" +
						"Create a new key at https://aistudio.google.com/apikey and update js/gemini_config.js"
				);
				return;
			}
			var model = models[attempt++];
			fetch(endpoint(model), {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(body),
			})
				.then(function (res) {
					return res.json().then(function (data) {
						return { ok: res.ok, status: res.status, data: data };
					});
				})
				.then(function (result) {
					if (!result.ok) {
						var raw =
							(result.data && result.data.error && result.data.error.message) || "";
						// auto-wait once if Gemini says "retry in Xs"
						if (result.status === 429 && !retried429) {
							var waitMs = parseRetryMs(raw) || 15000;
							retried429 = true;
							attempt = Math.max(0, attempt - 1); // retry same model
							setTimeout(tryModel, waitMs);
							return;
						}
						if (result.status === 404 || result.status === 429) {
							tryModel();
							return;
						}
						finishErr(friendlyError(result.status, result.data));
						return;
					}
					var reply = extractText(result.data);
					if (!reply) {
						finishErr("I couldn't generate a reply. Please try again.");
						return;
					}
					finishOk(reply);
				})
				.catch(function (err) {
					if (attempt < models.length) {
						tryModel();
						return;
					}
					finishErr(
						"Network error: " + (err && err.message ? err.message : "please try again.")
					);
				});
		}

		tryModel();
	}

	function extractText(data) {
		try {
			var parts = data.candidates[0].content.parts;
			var out = [];
			for (var i = 0; i < parts.length; i++) {
				if (parts[i].text) out.push(parts[i].text);
			}
			return out.join("\n").trim();
		} catch (e) {
			return "";
		}
	}

	function boot() {
		ensureWidget();
	}

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", boot);
	} else {
		boot();
	}
})();
