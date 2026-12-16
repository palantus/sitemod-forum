const elementName = 'thread-history-page'

import { state } from "../../system/core.mjs"
import api from "../../system/api.mjs"
import "../../components/field-ref.mjs"
import "../../components/action-bar.mjs"
import "../../components/action-bar-item.mjs"
import "../../components/data-table.mjs"
import { stylesheets } from "../../system/core.mjs"
import forumStyles from "../../forum-styles.mjs"
import { escapeHTML } from "../../libs/tools.mjs"

const template = document.createElement('template');
template.innerHTML = `

  <style>
    .history-table { min-width: 700px; }
    .history-table th:first-child { width: 190px; }
    .history-table th:nth-child(2) { width: 180px; }
  </style>

  <div id="container" class="forum-page">
    <header class="forum-page-header">
      <div class="forum-page-heading">
        <span class="forum-eyebrow">Forum</span>
        <h1 class="forum-title">Thread history</h1>
        <p class="forum-description">Audit the changes made to this discussion.</p>
      </div>
    </header>

    <section class="forum-panel">
      <div class="forum-panel-header">
        <h2 class="forum-panel-title">Thread <span class="id"></span></h2>
        <span class="forum-description title"></span>
      </div>
      <data-table class="forum-table-wrap"><table class="forum-table history-table">
      <thead>
      <tr>
        <th>Timestamp</th>
        <th>User</th>
        <th>Message</th>
      </tr>
      </thead>
      <tbody id="historybody">
      </tbody>
      </table></data-table>
    </section>
  </div>

`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' })
      .adoptedStyleSheets = [stylesheets.global, forumStyles];
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.threadId = parseInt(/\d+/.exec(state().path)[0])

    this.refreshData();
  }

  async refreshData() {
    let thread = (await api.query(`query Thread($id: Int){
        forumThread(id: $id){
            id,
            title,
            log{timestamp, user{id, name}, text}
        }
    }`, { id: this.threadId })).forumThread;

    this.shadowRoot.querySelector('.id').innerHTML = `<field-ref ref="/forum/thread/${thread.id}">${escapeHTML(String(thread.id))}</field-ref>`;
    this.shadowRoot.querySelector('.title').innerText = thread.title;
    this.shadowRoot.getElementById("historybody").innerHTML = thread.log.sort((a, b) => a.timestamp < b.timestamp ? 1 : -1).map(h => `
        <tr>
          <td>${escapeHTML(h.timestamp.replace("T", " ").slice(0, -4))}</td>
          <td>${h.user ? `<field-ref ref="/setup/users/${h.user.id}">${escapeHTML(h.user.name)}</field-ref>` : "N/A"}</td>
          <td>${escapeHTML(h.text)}</td>
        </tr>`).join("")
  }

  connectedCallback() {

  }

  disconnectedCallback() {
  }

}

window.customElements.define(elementName, Element);
export { Element, elementName as name }
