import { topics, outcomes } from "./topics.ts";
import { identity } from "../settings.mjs";
import { icon } from "../shared/icons.mjs";
function field(id, label, attrs = "", element = "input") {
  return `<div class="field" id="${id}-group"><label for="${id}">${label}</label>
  <${element} name="${id}" id="${id}" aria-describedby="${id}-error" ${attrs}>${element === "input" ? "" : "</textarea>"}
  <small id="${id}-error"></small></div>`;
}
export default (link) => `<div class="wrap contact">
 <section class="contact-text"><span class="kicker">Contact</span><h1>Talk to Ubaid</h1>
 <p>Get help with a project, report a problem or ask about reusing RepoGraph.</p>
 <p>For a private report or a real request, email me directly.</p>
 <a class="quiet" href="mailto:${identity.email}">${icon("Envelope")}${identity.email}</a>
 <p class="fine">Leave out source code, passwords, tokens and sensitive file paths. For help importing, <a href="${link("guide")}" target="_blank" rel="noopener noreferrer">open the guide in a new tab</a>.</p>
 </section>
 <form id="contact" class="contact-form" novalidate autocomplete="off" method="post" action="about:blank">
 <fieldset><legend>What can I help with?</legend><div class="topics">${topics.map(([key, name], i) => `<label><input name="topic" type="radio" value="${key}" ${!i ? "checked" : ""}>${name}</label>`).join("")}</div></fieldset>
 <div class="pair">${field("name", "Name (optional)", 'autocomplete="name" maxlength="80"')}${field("email", "Reply email", 'autocomplete="email" type="email" required maxlength="254"')}</div>
 ${field("subject", "Subject", 'maxlength="140" required')}
 ${field("details", "Additional information", 'maxlength="1000" rows="2"', "textarea")}
 ${field("message", "Message", 'maxlength="4000" rows="4" required', "textarea")}
 <input name="_gotcha" type="text" aria-hidden="true" hidden tabindex="-1" autocomplete="off">
 <div class="review-note"><strong>Local preview</strong><p>Test the form with sample information. Nothing is sent or saved. A live form would use an external delivery service. <a href="${link("privacy")}#contact">Privacy details</a></p>
 <details><summary>${icon("ChevronRight")} Test a delivery response</summary><fieldset><legend class="vh">Response</legend><div class="topics">${outcomes.map(([key, name], i) => `<label><input type="radio" name="outcome" value="${key}" ${i === 0 ? "checked" : ""}>${name}</label>`).join("")}</div></fieldset></details></div>
 <button disabled class="cta" type="submit">Test message ${icon("ArrowRight")}</button>
 <noscript>Enable JavaScript to test this local form.</noscript>
 <div role="status" class="result"></div><div role="alert" class="result"></div>
 </form></div>`;
