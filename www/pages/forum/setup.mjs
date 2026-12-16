const elementName = 'forum-setup-page'

import api from "../../system/api.mjs"
import "../../components/field-edit.mjs"
import "../../components/field-list.mjs"
import {on, off} from "../../system/events.mjs"
import {goto, stylesheets} from "../../system/core.mjs"
import "../../components/action-bar.mjs"
import "../../components/action-bar-item.mjs"
import forumStyles from "../../forum-styles.mjs"

const template = document.createElement('template');
template.innerHTML = `
  <style>
    #container { position: relative; }
    .forum-field-list { width: min(100%, 760px); }
    .setup-note { max-width: 760px; margin: 0 0 14px; }
  </style>  

  <action-bar>
    <action-bar-item id="map-users-btn">Map users</action-bar-item>
  </action-bar>

  <div id="container" class="forum-page">
    <header class="forum-page-header">
      <div class="forum-page-heading">
        <span class="forum-eyebrow">Administration</span>
        <h1 class="forum-title">Forum setup</h1>
        <p class="forum-description">Manage forum-wide settings and user mappings.</p>
      </div>
    </header>
    <section class="forum-panel">
      <div class="forum-panel-header"><h2 class="forum-panel-title">Attachments</h2></div>
      <div class="forum-panel-body">
        <p class="setup-note">This client-side limit controls which files can be attached to a thread. The Files mod still applies its own upload limits.</p>
        <field-list class="forum-field-list" labels-pct="60">
          <field-edit type="number" label="Max file size (MB)" id="maxFileSizeMB" title="Note that this limit is only enforced on the client, as the files mod should determine max upload size for a given user. As long as you can upload it to files, you can technically attach it to a thread."></field-edit>
        </field-list>
      </div>
    </section>
  </div>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' })
        .adoptedStyleSheets = [stylesheets.global, forumStyles];
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.refreshData = this.refreshData.bind(this); //Make sure "this" in that method refers to this
    
    this.shadowRoot.getElementById("map-users-btn").addEventListener("click", () => goto("/forum/missing-users"))
  }

  async refreshData(){

    let setup = await api.get("forum/setup")

    this.shadowRoot.getElementById("maxFileSizeMB").setAttribute("value", setup.maxFileSizeMB||0)

    this.shadowRoot.querySelectorAll("field-edit:not([disabled])").forEach(e => e.setAttribute("patch", `forum/setup`));
  }

  connectedCallback() {
    on("changed-page", elementName, this.refreshData)
  }

  disconnectedCallback() {
    off("changed-page", elementName)
  }
}

window.customElements.define(elementName, Element);
export {Element, elementName as name}