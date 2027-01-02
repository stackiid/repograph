import { topics } from "./topics.ts";
import { identity } from "../settings.mjs";
import { icon } from "../shared/icons.mjs";
function field(id, label, attrs, textarea = false) {
  const props = `name="${id}" id="${id}" aria-describedby="${id}-error" ${attrs}`;
  return `<div class="field" id="${id}-group" ${id === "details" ? "hidden" : ""}>
    <label for="${id}">${label}</label>
    ${textarea ? `<textarea ${props}></textarea>` : `<input ${props}>`}
    <small id="${id}-error"></small></div>`;
}
export default (link) => `<div class="wrap contact">
 <section class="contact-text">
   <span class="kicker">Contact</span>
   <h1>Get in touch</h1>
   <p>Ask a question, report an issue or share an idea for RepoGraph.</p>
   <div class="contact-links">
    <a href="mailto:${identity.email}"><span class="contact-symbol" aria-hidden="true">${icon("Envelope")}</span><span><strong>Email Ubaid Ahmad</strong>${identity.email}</span></a>
    <a href="${link("guide")}"><span class="contact-symbol" aria-hidden="true">${icon("BookOpen")}</span><span><strong>Read the guide</strong>Import a project and explore your first map.</span></a>
   </div>
 </section>
 <form id="contact" class="contact-form" novalidate method="post" action="${identity.contactEndpoint}">
 <fieldset><legend>What’s this about?</legend><div class="topics">${topics.map(([key, name], i) => `<label><input name="topic" type="radio" required value="${key}" ${i === 0 ? "checked" : ""}>${name}</label>`).join("")}</div></fieldset>
 <div class="pair">${field("name", "Name", 'autocomplete="name" required maxlength="80"')}${field("email", "Email", 'autocomplete="email" type="email" inputmode="email" required maxlength="254"')}</div>
 ${field("subject", "Subject", 'maxlength="140" required')}
 ${field("details", "Details", 'maxlength="1000" rows="2" disabled', true)}
 ${field("message", "Message", 'maxlength="4000" rows="4" required placeholder="How can I help?"', true)}
 <input name="_gotcha" type="text" aria-hidden="true" hidden tabindex="-1" autocomplete="off">
 <p class="contact-note">${icon("ShieldHalved")}<span>Leave out private code, passwords and tokens. <a href="${link("privacy")}#contact" target="_blank" rel="noopener noreferrer">Privacy details</a></span></p>
 <button disabled class="cta" type="submit"><span>Send message</span> ${icon("PaperPlane")}</button>
 <noscript>Enable JavaScript to send this form or email <a href="mailto:${identity.email}">${identity.email}</a>.</noscript>
 <div role="status" class="result" aria-atomic="true"></div><div role="alert" class="result" aria-atomic="true"></div>
 </form></div>`;
