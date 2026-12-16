const elementName = 'forum-missing-users-page'

import api from "../../system/api.mjs"
import "../../components/action-bar.mjs"
import "../../components/action-bar-item.mjs"
import "../../components/field-ref.mjs"
import "../../components/field-edit.mjs"
import "../../components/data-table.mjs"
import {on, off} from "../../system/events.mjs"
import { showDialog, alertDialog } from "../../components/dialog.mjs"
import { stylesheets } from "../../system/core.mjs"
import forumStyles from "../../forum-styles.mjs"
import { escapeHTML } from "../../libs/tools.mjs"

const template = document.createElement('template');
template.innerHTML = `
  <style>
    #container { position: relative; }
    .mapping-table { min-width: 700px; }
    .mapping-table th:first-child { width: 260px; }
    .mapping-table th:nth-child(2) { width: 170px; }
    .mapping-actions { display: flex; flex-wrap: wrap; gap: 7px; }
  </style>  

  <action-bar>
      <action-bar-item id="refresh-btn">Refresh</action-bar-item>
  </action-bar>

  <div id="container" class="forum-page">
    <header class="forum-page-header">
      <div class="forum-page-heading">
        <span class="forum-eyebrow">Administration</span>
        <h1 class="forum-title">Map forum users</h1>
        <p class="forum-description">Match legacy forum display names to SiteCore user accounts.</p>
      </div>
    </header>
    <section class="forum-panel">
      <div class="forum-panel-header"><h2 class="forum-panel-title">Unmapped names</h2></div>
      <data-table class="forum-table-wrap"><table class="forum-table mapping-table">
        <thead>
            <tr>
              <th>Name</th>
              <th>Suggested User</th>
              <th>Actions</th>
            </tr>
        </thead>
        <tbody id="names">
        </tbody>
      </table></data-table>
      <div class="forum-empty hidden" id="empty-names">There are no forum names to map.</div>
    </section>
  </div>

  <dialog-component title="Map name to user" id="map-dialog">
    <field-component label="Name"><input id="map-name"></input></field-component>
    <label for="map-userId">User Id</label>
    <field-edit type="select" id="map-userId" lookup="user"></field-edit>
  </dialog-component>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' })
        .adoptedStyleSheets = [stylesheets.global, forumStyles];
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.refreshData = this.refreshData.bind(this); 
    this.tableClick = this.tableClick.bind(this); 
    
    this.shadowRoot.querySelector("#refresh-btn").addEventListener("click", this.refreshData)
    this.shadowRoot.getElementById("names").addEventListener("click", this.tableClick)

    this.refreshData();
  }

  async refreshData(){
    let names = await api.get("forum/users/missing")

    this.shadowRoot.getElementById("empty-names").classList.toggle("hidden", names.length > 0)
    this.shadowRoot.getElementById('names').innerHTML = names.sort((a, b) => a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1)
                                                                       .map(name => `
            <tr class="result" data-name="${escapeHTML(name.name)}" data-userId="${escapeHTML(String(name.suggestedUserId || ""))}">
                <td>${escapeHTML(name.name)}</td>
                <td>${name.suggestedUserId ? `<field-ref ref="/setup/users/${encodeURIComponent(String(name.suggestedUserId))}">${escapeHTML(String(name.suggestedUserId))}</field-ref>`:''}</td>
                <td><div class="mapping-actions">
                  <button class="map styled">Map</button>
                  ${name.suggestedUserId ? `<button class="confirm styled">Confirm suggestion</button>` : ''}
                </div></td>
            </tr>
        `).join("")
  }

  tableClick(e){
    let row = e.target.closest("tr")
    let name = row.getAttribute("data-name")
    let userId = row.getAttribute("data-userId")
    if(e.target.classList.contains("map")){
      this.mapName(name)
    } else if(e.target.classList.contains("confirm")){
      api.post(`forum/users/${userId}/map`, {name}).then(this.refreshData)
    }
  }

  mapName(name){
    if(!name) return alertDialog("Missing name")
    let dialog = this.shadowRoot.querySelector("#map-dialog")
    this.shadowRoot.getElementById("map-name").value = name

    showDialog(dialog, {
      show: () => this.shadowRoot.getElementById("map-userId").focus(),
      ok: async (val) => {
        api.post(`forum/users/${val.userId}/map`, {name: val.name}).then(this.refreshData)
      },
      validate: (val) => 
          !val.userId ? "Please fill out userId"
        : !val.name ? "Please fill out name"
        : true,
      values: () => {return {
        name: this.shadowRoot.getElementById("map-name").value,
        userId: this.shadowRoot.getElementById("map-userId").getValue()
      }},
      close: () => {
        this.shadowRoot.querySelectorAll("field-component input").forEach(e => e.value = '')
      }
    })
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