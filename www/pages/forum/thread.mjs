const elementName = 'forumthread-page'

import api from "../../system/api.mjs"
import { on, off, fire } from "../../system/events.mjs"
import { state, setPageTitle, goto, stylesheets } from "../../system/core.mjs"
import forumStyles from "../../forum-styles.mjs"
import { getUser } from "../../system/user.mjs"
import "../../components/action-bar.mjs"
import "../../components/action-bar-item.mjs"
import "../../components/dropdown-menu.mjs"
import "../../components/field-ref.mjs"
import "../../components/list-inline.mjs"
import "../../components/field-edit.mjs"
import "../../components/progress.mjs"
import { confirmDialog, alertDialog, promptDialog, showDialog } from "../../components/dialog.mjs"
import { escapeHTML } from "../../libs/tools.mjs"

const template = document.createElement('template');
template.innerHTML = `
  <style>
    #threadinfo { display: none; }
    .thread-info-grid { display: grid; gap: 8px; padding: 14px 16px; }
    .thread-meta-item {
      display: grid;
      grid-template-columns: minmax(80px, 96px) minmax(0, 1fr);
      align-items: start;
      gap: 0 12px;
      min-width: 0;
    }
    .thread-meta-label {
      color: var(--text-secondary);
      font-size: .72rem;
      font-weight: 650;
      letter-spacing: .065em;
      text-transform: uppercase;
    }
    .thread-meta-value { min-width: 0; color: var(--text-primary); overflow-wrap: anywhere; }
    .thread-title-row { display: flex; align-items: flex-start; gap: 8px; min-width: 0; }
    .thread-title-row .forum-title { flex: 1 1 auto; }
    .title-edit {
      flex: 0 0 auto;
      display: inline-grid;
      place-items: center;
      width: 34px;
      height: 34px;
      border: 1px solid var(--border-subtle);
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      background: var(--surface);
      cursor: pointer;
    }
    .title-edit:hover { color: var(--text-primary); background: var(--surface-hover); }
    .thread-header-actions { display: flex; flex: 0 0 auto; align-items: center; gap: 8px; }
    #subscribe[ subscribed ] { border-color: var(--accent-color); background: var(--accent-back); }
    .forum-post-actions { display: flex; align-items: center; gap: 8px; }
    .postoptions { position: static; user-select: none; }
    #reply-section { display: grid; gap: 12px; }
    #reply { justify-self: start; }
    #reply-editor-container, richtext-component { display: block; min-width: 0; }
    #add-file-dialog { max-width: min(680px, calc(100vw - 24px)); }
    @media (max-width: 520px) {
      .thread-header-actions { width: 100%; }
      #subscribe { width: 100%; }
      .thread-meta-item { grid-template-columns: minmax(70px, 82px) minmax(0, 1fr); gap: 0 8px; }
      #reply { width: 100%; }
    }
  </style>  

  <action-bar class="hidden">
    <action-bar-item id="delete" title="Only possible for owner of thread and admins">Delete thread</action-bar-item>
    <action-bar-item id="move-thread-btn" title="Only possible for admins">Move thread</action-bar-item>
    <action-bar-item id="history-btn" title="Only possible for admins">History</action-bar-item>
  </action-bar>

  <div id="container" class="forum-page">
    <header class="forum-page-header">
      <div class="forum-page-heading">
        <span class="forum-eyebrow">Forum thread</span>
        <div class="thread-title-row">
          <h1 id="title-container" class="forum-title"><span id="title"></span></h1>
          <button type="button" id="edit-title" class="title-edit hidden" title="Edit thread title" aria-label="Edit thread title">&#9998;</button>
        </div>
      </div>
      <div class="thread-header-actions">
        <button class="styled" id="subscribe">Subscribe</button>
      </div>
    </header>
    <section id="threadinfo" class="forum-panel"></section>
    <div id="posts" class="forum-post-list"></div>
    <section id="reply-section" class="hidden">
      <button id="reply" class="styled">Post new reply</button>
      <div id="reply-editor-container"></div>
    </section>
  </div>

  <dialog-component title="Add file" id="add-file-dialog">
    <input type="file" multiple>
    <progress-bar complete-text="Upload complete!"></progress-bar>
    <br><br><br>
    <h3>Access:</h3>
    <p>Select the following checkbox, if all other forum users should be able to view the file. If you do not select this, only forum admins can see the file. Before selecting it, please make sure that it doesn't contain any sensitive information.</p>
    <label for="file-access-all">All forum users</label>
    <input id="file-access-all" type="checkbox"></input>
  </dialog-component>

  <dialog-component title="Move thread" id="move-dialog">
    <field-component label="Destination forum">
      <field-edit id="move-dest-id" type="select" lookup="forum"></field-edit>
    </field-component>
  </dialog-component>
`;

class Element extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: 'open' })
      .adoptedStyleSheets = [stylesheets.global, forumStyles];
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.replyClicked = this.replyClicked.bind(this)
    this.postReply = this.postReply.bind(this)
    this.toggleReplyEditor = this.toggleReplyEditor.bind(this)
    this.refreshData = this.refreshData.bind(this)
    this.deleteClicked = this.deleteClicked.bind(this)
    this.postsClicked = this.postsClicked.bind(this)
    this.titleEditClicked = this.titleEditClicked.bind(this)
    this.addFile = this.addFile.bind(this)
    this.subscribeClicked = this.subscribeClicked.bind(this)
    this.moveThread = this.moveThread.bind(this)

    this.shadowRoot.getElementById("reply").addEventListener("click", this.replyClicked)
    this.shadowRoot.getElementById("delete").addEventListener("click", this.deleteClicked)
    this.shadowRoot.getElementById("posts").addEventListener("click", this.postsClicked)
    this.shadowRoot.getElementById("edit-title").addEventListener("click", this.titleEditClicked)
    this.shadowRoot.getElementById("subscribe").addEventListener("click", this.subscribeClicked);
    this.shadowRoot.getElementById("move-thread-btn").addEventListener("click", this.moveThread);
    this.shadowRoot.getElementById("history-btn").addEventListener("click", () => goto(`/forum/thread/${this.threadId}/history`))

    this.threadId = this.getAttribute("threadid") || parseInt(/\d+/.exec(state().path)?.[0]);

    setTimeout(() => {
      fire("forum-thread-page-created", {
        page: this,
        container: this.shadowRoot.getElementById("container"),
        threadId: this.threadId
      })
    }, 0)
  }

  connectedCallback() {
    this.shadowRoot.getElementById("threadinfo").style.display = "none";
    on("changed-page", elementName, this.refreshData)
  }

  disconnectedCallback() {
    off("changed-page", elementName)
  }

  async refreshData() {
    if (!this.threadId) return;

    let threadId = this.threadId;

    let { forumThread: thread, forumClientSetup: setup } = await api.query(`{
      forumThread(id: ${threadId}){
        id, title, author{name, user{id}}, date, isSubscribed
        posts{id, author{name, user{id}}, date, edited, body, bodyHTML}
      }
      forumClientSetup{
        maxFileSizeMB
      }
    }`)

    if (!thread) {
      alertDialog("Thread doesn't exist")
      return;
    }

    setPageTitle(thread.title)

    let user = await getUser()

    this.thread = thread;
    this.setup = setup;
    this.shadowRoot.getElementById("posts").innerHTML = thread.posts.sort((a, b) => a.date < b.date ? -1 : 1)
      .map(p => {
        const postDate = p.date.replaceAll("T", " ").substring(0, 19)
        const editedDate = p.edited ? p.edited.replaceAll("T", " ").substring(0, 19) : "<never>"
        const authorPath = `/forum/profile?name=${encodeURIComponent(String(p.author.name))}`
        return `
          <article class="forum-post post" data-postId="${p.id}">
            <header class="forum-post-header">
              <div class="forum-post-author"><field-ref ref="${escapeHTML(authorPath)}">${escapeHTML(String(p.author.name))}</field-ref></div>
              <div class="forum-post-actions">
                <time class="forum-post-date" title="Originally posted: ${escapeHTML(postDate)}&#10;Edited: ${escapeHTML(editedDate)}">${escapeHTML(p.edited ? "(edited) " + editedDate : postDate)}</time>
                <dropdown-menu-component class="postoptions" title="Options" width="300px">
                  <span slot="label" style="font-size: 80%" tabindex="0">&vellip;</span>
                  <div slot="content">
                    <h2>Options</h2>
                    <p>You have the following options available:</p>
                    <button class="delete${(user.id == p.author.user?.id || user.permissions.includes("forum.admin")) && user.permissions.includes("forum.post.delete") ? "" : " hidden"}">Delete post</button>
                    <button class="edit${(user.id == p.author.user?.id || user.permissions.includes("forum.admin")) && user.permissions.includes("forum.post.edit") ? "" : " hidden"}">Edit post</button>
                  </div>
                </dropdown-menu-component>
              </div>
            </header>
            <div class="forum-post-body${p.bodyHTML ? " rendered" : ""}">${p.bodyHTML ? p.bodyHTML : p.body.trim().replace(/(\r\n|\n|\r)/gm, "<br/>")}</div>
          </article>`
      }).join("")

    this.shadowRoot.getElementById("title").innerText = thread.title

    let hasParticipated = thread.posts.find(p => p.author.name == user.name) ? true : false

    this.shadowRoot.getElementById("subscribe").innerText = (thread.isSubscribed || hasParticipated) ? "Unsubscribe" : "Subscribe"
    this.shadowRoot.getElementById("subscribe").toggleAttribute("subscribed", thread.isSubscribed || hasParticipated)
    this.shadowRoot.getElementById("subscribe").setAttribute("title", hasParticipated ? "You have participated in the thread, so you will always receive notifications" : "")
    this.shadowRoot.getElementById("subscribe").toggleAttribute("disabled", hasParticipated)

    let threadInfoContainer = this.shadowRoot.getElementById("threadinfo")
    threadInfoContainer.style.display = "block";

    const threadAuthorPath = `/forum/profile?name=${encodeURIComponent(String(thread.author.name))}`
    threadInfoContainer.innerHTML = `
      <div class="forum-panel-header"><h2 class="forum-panel-title">Thread details</h2></div>
      <div class="thread-info-grid">
        <div class="thread-meta-item"><span class="thread-meta-label">Id</span><span class="thread-meta-value" id="threadid"><field-ref ref="/forum/thread/${thread.id}">${thread.id}</field-ref></span></div>
        <div class="thread-meta-item"><span class="thread-meta-label">Author</span><span class="thread-meta-value" id="threadauthor"><field-ref ref="${escapeHTML(threadAuthorPath)}">${escapeHTML(String(thread.author.name))}</field-ref></span></div>
        <div class="thread-meta-item"><span class="thread-meta-label">Date</span><time class="thread-meta-value" id="threaddate">${escapeHTML(thread.date.replaceAll("T", " ").substring(0, 19))}</time></div>
        <div class="thread-meta-item"><span class="thread-meta-label">Files</span><span class="thread-meta-value"><list-inline-component id="files"></list-inline-component></span></div>
      </div>
    `

    let fileContainer = this.shadowRoot.getElementById("files")
    fileContainer.setup({
      add: user.permissions.includes("forum.thread.attach-file") && user.permissions.includes("forum.thread.edit") ? this.addFile : undefined,
      validateAdd: () => true,
      remove: user.permissions.includes("forum.thread.edit") ? async file => api.del(`forum/thread/${this.threadId}/file/${file.id}`) : undefined,
      validateRemove: file => confirmDialog(`Are you sure that you want to remove file "${file.name}"?`),
      getData: async () => (await api.query(`{forumThread(id: ${this.threadId}){files{id,name}}}`)).forumThread.files,
      toHTML: file => `<span>${file.name}</span>`,
      click: file => goto(`/file/${file.id}`)
    })

    this.shadowRoot.getElementById("delete").classList.toggle("hidden", (user.id != thread.author.user?.id && !user.permissions.includes("forum.admin")) || !user.permissions.includes("forum.thread.delete"))
    this.shadowRoot.getElementById("move-thread-btn").classList.toggle("hidden", !user.permissions.includes("forum.admin"))
    this.shadowRoot.getElementById("history-btn").classList.toggle("hidden", !user.permissions.includes("forum.admin"))
    this.shadowRoot.getElementById("edit-title").classList.toggle("hidden", (user.id != thread.author.user?.id && !user.permissions.includes("forum.admin")) || !user.permissions.includes("forum.thread.edit"))
    this.shadowRoot.getElementById("reply").classList.toggle("hidden", !user.permissions.includes("forum.post.create"))
    this.shadowRoot.getElementById("reply-section").classList.toggle("hidden", !user.permissions.includes("forum.post.create"))

    //Hide actionbar if there aren't any buttons visible
    this.shadowRoot.querySelector("action-bar").classList.toggle("hidden", !!!this.shadowRoot.querySelector("action-bar action-bar-item:not(.hidden)"))

    if (thread.posts.length < 1 && user.permissions.includes("forum.post.create")) {
      this.replyClicked()
    }
  }

  replyClicked() {
    if (!this.threadId) return;
    this.toggleReplyEditor(true)
    this.shadowRoot.getElementById("reply-editor")?.value("")
    this.shadowRoot.getElementById("reply-editor")?.focus()
  }

  postReply(body) {
    if (!this.threadId) return;
    this.toggleReplyEditor(false)
    if (body) {
      api.post(`forum/thread/${this.threadId}/posts`, { body }).then(this.refreshData)
    }
  }

  toggleReplyEditor(visible) {
    this.shadowRoot.getElementById("reply").classList.toggle("hidden", visible)
    let editor = this.shadowRoot.getElementById("reply-editor")
    if (editor) {
      editor.classList.toggle("hidden", !visible)
    } else {
      // Don't load the editor, unless it is needed
      import("../../components/richtext.mjs").then(() => {
        this.shadowRoot.getElementById("reply-editor-container").innerHTML = `<richtext-component id="reply-editor" nosave submit></richtext-component>`
        editor = this.shadowRoot.getElementById("reply-editor")
        editor.addEventListener("close", () => this.toggleReplyEditor(false))
        editor.addEventListener("submit", ({ detail: { text } }) => this.postReply(text))
        editor.focus()
      })
    }
  }

  async deleteClicked() {
    if (!this.threadId) return;
    if (!(await confirmDialog("Are you sure that you want to delete this thread?"))) return;
    await api.del(`forum/thread/${this.threadId}`)
    window.history.back();
  }

  async postsClicked(e) {
    if (e.target.tagName != "BUTTON") return;
    let post = e.target.closest(".post")
    let id = post?.getAttribute("data-postId")
    if (!id) return;
    if (e.target.classList.contains("delete")) {
      if (!(await confirmDialog(`Are you sure that you want to delete this post?`))) return;
      await api.del(`forum/post/${id}`)
      this.refreshData()
    } else if (e.target.classList.contains("edit")) {
      // Don't load the editor, unless it is needed
      import("../../components/richtext.mjs").then(() => {
        let container = this.shadowRoot.getElementById("posts")
        container.querySelectorAll(".post-edit").forEach(e => e.remove())
        let div = document.createElement("div")
        div.classList.add("post-edit")
        div.innerHTML = `<richtext-component id="post-edit"></richtext-component>`
        let editor = div.firstChild
        editor.addEventListener("close", () => container.querySelectorAll(".post-edit").forEach(e => e.remove()))
        editor.addEventListener("save", async ({ detail: { text } }) => {
          await api.patch(`forum/post/${id}`, { body: text })
          this.refreshData()
        })
        editor.value(this.thread.posts.find(p => p.id == id).body)
        let nextPostE = post.nextElementSibling
        if (nextPostE)
          container.insertBefore(div, nextPostE)
        else
          container.appendChild(div)
      })
    }
  }

  async titleEditClicked() {
    if (!this.threadId) return;
    let newTitle = await promptDialog("Enter new title", this.thread.title, { selectValue: true, title: "Edit thread title" });
    if (!newTitle || newTitle == this.thread.title) return;
    await api.patch(`forum/thread/${this.threadId}`, { title: newTitle })
    this.refreshData()
  }

  async addFile() {
    return new Promise((resolve, reject) => {
      let dialog = this.shadowRoot.getElementById("add-file-dialog")
      let progress = dialog.querySelector("progress-bar")
      progress.classList.toggle("hidden", true)
      let onProgress = value => progress.setAttribute("value", value)
      showDialog(dialog, {
        ok: async (val) => {
          progress.classList.toggle("hidden", false)
          let formData = new FormData();
          for (let file of dialog.querySelector("input[type=file]").files)
            formData.append("file", file);
          let file = (await api.upload(`file/tag/forum-file/upload?acl=r:${val.accessAll ? "permission:forum.read" : "permission:forum.admin"};w:permission:forum.admin`, formData, { onProgress }))?.[0];
          if (file) {
            await api.post(`forum/thread/${this.threadId}/files`, { fileId: file.id })
            return resolve()
          } else {
            alertDialog("Could not attach file. Try again.")
          }
          reject();
        },
        validate: (val) => {
          let tooLargeFiles = Array.from(dialog.querySelector("input[type=file]").files).filter(f => f.size > this.setup.maxFileSizeMB * 1000000).map(f => f.name)
          if (tooLargeFiles.length > 0) {
            return `The following files exceed size limit of ${this.setup.maxFileSizeMB} MB: <br> - ${tooLargeFiles.join("<br> - ")}`
          }
          return true
        },
        values: () => {
          return {
            accessAll: dialog.querySelector("#file-access-all").checked,
          }
        },
        close: () => {
          dialog.querySelectorAll("field-component input").forEach(e => e.value = '')
        }
      })
    })
  }

  async subscribeClicked() {
    let isSubscribed = this.shadowRoot.getElementById("subscribe").hasAttribute("subscribed")

    await api.post(`forum/thread/${this.threadId}/${isSubscribed ? "un" : ""}subscribe`)
    let { forumThread: thread } = await api.query(`{forumThread(id: ${this.threadId}){isSubscribed}}`)

    this.shadowRoot.getElementById("subscribe").innerText = thread.isSubscribed ? "Unsubscribe" : "Subscribe"
    this.shadowRoot.getElementById("subscribe").toggleAttribute("subscribed", thread.isSubscribed)
  }

  moveThread() {
    let dialog = this.shadowRoot.querySelector("#move-dialog")

    showDialog(dialog, {
      show: () => this.shadowRoot.getElementById("move-dest-id").focus(),
      ok: async (val) => api.patch(`forum/thread/${this.threadId}`, { forumId: val.id }),
      validate: async (val) =>
        !val.id ? "Please fill out id"
          : !(await api.get(`forum/forum/${val.id}/exists`)) ? "The forum doesn't exists"
            : true,
      values: () => {
        return {
          id: this.shadowRoot.getElementById("move-dest-id").getValue()
        }
      },
      close: () => {
        this.shadowRoot.querySelectorAll("field-component input").forEach(e => e.value = '')
      }
    })
  }

  static get observedAttributes() {
    return ["threadid"];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    switch (name) {
      case "threadid":
        if (newValue) {
          this.threadId = parseInt(newValue);
          this.refreshData();
          this.dispatchEvent(new CustomEvent("changed-thread", { detail: { id: this.threadId, component: this }, bubbles: true, cancelable: false }));
        }
        break;
    }
  }
}

window.customElements.define(elementName, Element);
export { Element, elementName as name }
