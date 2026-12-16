const elementName = 'forum-profile-page'

import api from "../../system/api.mjs"
import "../../components/field-edit.mjs"
import "../../components/field-list.mjs"
import "../../components/data-table.mjs"
import {on, off} from "../../system/events.mjs"
import {state, goto, stylesheets} from "../../system/core.mjs"
import forumStyles from "../../forum-styles.mjs"
import { getUser } from "../../system/user.mjs"
import { escapeHTML } from "../../libs/tools.mjs"

const template = document.createElement('template');
template.innerHTML = `
  <style>
    .profile-table { min-width: 520px; }
    .profile-table th:first-child { width: 190px; }
    .profile-actions { padding: 0 16px 16px; }
  </style>  

  <div id="container" class="forum-page">
    <header class="forum-page-header">
      <div class="forum-page-heading">
        <span class="forum-eyebrow">Community</span>
        <h1 class="forum-title">Forum profile</h1>
        <p class="forum-description" id="profile-description">Activity and participation at a glance.</p>
      </div>
    </header>

    <section class="forum-panel">
      <div class="forum-panel-header"><h2 class="forum-panel-title">Profile overview</h2></div>
      <div class="forum-panel-body">
        <field-list class="forum-field-list" labels-pct="30">
          <field-edit type="text" label="Name" id="name" disabled></field-edit>
          <field-edit type="number" label="Threads count" id="threadCount" disabled></field-edit>
          <field-edit type="number" label="Posts count" id="postCount" disabled></field-edit>
        </field-list>
      </div>
    </section>

    <div class="forum-section-list">
      <section class="forum-panel">
        <div class="forum-panel-header"><h2 class="forum-panel-title">Latest threads started</h2></div>
        <data-table class="forum-table-wrap"><table class="forum-table profile-table">
          <thead><tr><th>Started</th><th>Thread</th></tr></thead>
          <tbody id="lastthreads"></tbody>
        </table></data-table>
        <div id="empty-threads" class="forum-empty hidden">No threads started yet.</div>
        <div class="profile-actions"><button class="styled" id="view-all-threads">View all threads</button></div>
      </section>

      <section class="forum-panel">
        <div class="forum-panel-header"><h2 class="forum-panel-title">Latest threads participated in</h2></div>
        <data-table class="forum-table-wrap"><table class="forum-table profile-table">
          <thead><tr><th>Last post</th><th>Thread</th></tr></thead>
          <tbody id="lastposts"></tbody>
        </table></data-table>
        <div id="empty-posts" class="forum-empty hidden">No replies yet.</div>
        <div class="profile-actions"><button class="styled" id="view-all-posts">View all posts</button></div>
      </section>
    </div>
  </div>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' })
        .adoptedStyleSheets = [stylesheets.global, forumStyles];
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.refreshData = this.refreshData.bind(this)

    this.shadowRoot.getElementById("view-all-threads").addEventListener("click", () => {
      if(this.profile?.id) goto(`/forum?filter=authoruser%3A${this.profile.id}`)
      else goto(`/forum?filter=author%3A%22${this.userName}%22`)
    })
    this.shadowRoot.getElementById("view-all-posts").addEventListener("click", () => {
      if(this.profile?.id) goto(`/forum?filter=withuser%3A${this.profile.id}`)
      else goto(`/forum?filter=with%3A%22${this.userName}%22`)
    })
  }

  async refreshData(){
    this.userName = state().query.name || (await getUser()).name
    let profile = this.profile = (await api.query(`{forumProfile(name: "${this.userName}", returnCount: 10) {id, name, threadCount, postCount, threads{id, date, title}, posts{id, date, thread{id, title}}}}`)).forumProfile
    this.shadowRoot.getElementById("profile-description").textContent = `Recent activity for ${this.userName}.`

    this.shadowRoot.getElementById("name").setAttribute("value", profile?.name||this.userName);
    this.shadowRoot.getElementById("threadCount").setAttribute("value", profile?.threadCount||0);
    this.shadowRoot.getElementById("postCount").setAttribute("value", profile?.postCount||0);

    this.shadowRoot.getElementById("lastthreads").innerHTML = profile?.threads.map(t => `
        <tr>
          <td>${escapeHTML(t.date.substring(0, 19).replace("T", ' '))}</td>
          <td><field-ref ref="/forum/thread/${t.id}">${escapeHTML(t.title)}</field-ref></td>
        </tr>
      `).join("")||""
    this.shadowRoot.getElementById("empty-threads").classList.toggle("hidden", !!profile?.threads.length)

    this.shadowRoot.getElementById("lastposts").innerHTML = profile?.posts.map(p => `
        <tr>
          <td>${escapeHTML(p.date.substring(0, 19).replace("T", ' '))}</td>
          <td><field-ref ref="/forum/thread/${p.thread.id}">${escapeHTML(p.thread.title)}</field-ref></td>
        </tr>
      `).join("")||""
    this.shadowRoot.getElementById("empty-posts").classList.toggle("hidden", !!profile?.posts.length)
  }

  connectedCallback() {
    on("changed-page", elementName, this.refreshData)
    on("changed-page-query", elementName, this.refreshData)
  }

  disconnectedCallback() {
    off("changed-page", elementName)
    off("changed-page-query", elementName)
  }
}

window.customElements.define(elementName, Element);
export {Element, elementName as name}