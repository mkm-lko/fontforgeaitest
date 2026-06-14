// state
let notebooks = [];
let activeNotebookId = null;
let currentPageIndex = 0;
let activeTool = 'select'; 
let selectedElementId = null;
let theme = 'light';

const MAX_PAGES = 30;
const FONTS = ['Inter', 'Playfair Display', 'Poppins', 'Roboto', 'Montserrat', 'Merriweather', 'Caveat', 'Pacifico'];

// Utils
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function saveState() {
  localStorage.setItem('creative_notebooks', JSON.stringify(notebooks));
  localStorage.setItem('creative_theme', theme);
}

function loadState() {
  const saved = localStorage.getItem('creative_notebooks');
  if (saved) {
    try {
      notebooks = JSON.parse(saved);
    } catch(e) {
      console.error("Error parsing notebooks", e);
    }
  }
  const savedTheme = localStorage.getItem('creative_theme');
  if (savedTheme) theme = savedTheme;
  document.documentElement.setAttribute('data-theme', theme);
}

// Core Operations
function createNotebook() {
  const newNb = {
    id: generateId(),
    title: 'Untitled Notebook',
    coverColor: '#6366f1',
    coverImage: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pages: Array.from({ length: MAX_PAGES }, (_, i) => ({
      id: generateId(),
      pageNumber: i + 1,
      elements: []
    }))
  };
  notebooks.unshift(newNb);
  saveState();
  return newNb.id;
}

function updateNotebook(id, updates) {
  notebooks = notebooks.map(nb => nb.id === id ? { ...nb, ...updates, updatedAt: new Date().toISOString() } : nb);
  saveState();
  render();
}

function deleteNotebook(id) {
  if (confirm('Are you sure you want to delete this notebook?')) {
    notebooks = notebooks.filter(nb => nb.id !== id);
    if (activeNotebookId === id) activeNotebookId = null;
    saveState();
    render();
  }
}

function getActiveNotebook() {
  return notebooks.find(nb => nb.id === activeNotebookId);
}

function updatePageElements(elements) {
  const nb = getActiveNotebook();
  if (!nb) return;
  const newPages = [...nb.pages];
  newPages[currentPageIndex].elements = elements;
  updateNotebook(nb.id, { pages: newPages });
}

function updateElement(id, updates) {
  const nb = getActiveNotebook();
  if (!nb) return;
  const elements = nb.pages[currentPageIndex].elements.map(el => el.id === id ? { ...el, ...updates } : el);
  updatePageElements(elements);
}

function deleteElement(id) {
  const nb = getActiveNotebook();
  if (!nb) return;
  const elements = nb.pages[currentPageIndex].elements.filter(el => el.id !== id);
  if (selectedElementId === id) selectedElementId = null;
  updatePageElements(elements);
}

// Rendering
const appContainer = document.getElementById('app');

function render() {
  if (activeNotebookId) {
    renderEditor();
  } else {
    renderDashboard();
  }
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// --- DASHBOARD ---
function renderDashboard() {
  const recentNotebooks = [...notebooks].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 3);
  
  let html = `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <div class="dashboard-title">Creative Notebook</div>
        <div class="header-actions">
          <div class="search-bar">
            <i data-lucide="search" style="color:var(--text-muted); width:20px;"></i>
            <input type="text" id="searchInput" placeholder="Search notebooks..." oninput="filterNotebooks(this.value)">
          </div>
          <button class="btn btn-icon" onclick="toggleTheme()" title="Toggle Theme">
            <i data-lucide="${theme === 'light' ? 'moon' : 'sun'}"></i>
          </button>
        </div>
      </header>

      <div id="dashboardContent">
        <div class="hero-section">
          <div>
            <h2 style="font-family: var(--font-playfair); font-size: 2rem; margin-bottom: 1rem; color: var(--text-primary)">
              Capture your creativity.
            </h2>
            <button class="btn btn-primary create-btn" onclick="handleCreateNotebook()">
              <i data-lucide="plus"></i> Create New Notebook
            </button>
          </div>
        </div>
        
        ${recentNotebooks.length > 0 ? `
        <section>
          <h2 class="section-title"><i data-lucide="clock"></i> Recent Notebooks</h2>
          <div class="notebook-grid" style="grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); margin-bottom: 3rem;">
            ${recentNotebooks.map(nb => getNotebookCardHTML(nb)).join('')}
          </div>
        </section>
        ` : ''}

        <section>
          <h2 class="section-title"><i data-lucide="book"></i> All Notebooks</h2>
          <div class="notebook-grid" id="allNotebooksGrid">
            ${notebooks.map(nb => getNotebookCardHTML(nb)).join('')}
          </div>
        </section>
      </div>
    </div>
  `;
  appContainer.innerHTML = html;
}

function getNotebookCardHTML(nb) {
  const style = nb.coverImage ? `background: url(${nb.coverImage}) center/cover` : `background: ${nb.coverColor}`;
  return `
    <div class="notebook-card" style="${style}" onclick="openNotebook('${nb.id}')">
      <div class="card-content">
        <h3 class="card-title">${nb.title}</h3>
        <p class="card-meta">Updated ${new Date(nb.updatedAt).toLocaleDateString()}</p>
        <p class="card-meta" style="margin-top: 0.5rem">${nb.pages.length} Pages</p>
      </div>
      <div class="card-actions">
        <button class="action-btn" onclick="renameNotebook(event, '${nb.id}', '${nb.title.replace(/'/g, "\\'")}')" title="Rename">
          <i data-lucide="edit-2" style="width:16px; height:16px;"></i>
        </button>
        <button class="action-btn" onclick="deleteNotebookWrapper(event, '${nb.id}')" title="Delete">
          <i data-lucide="trash-2" style="width:16px; height:16px;"></i>
        </button>
      </div>
    </div>
  `;
}

window.filterNotebooks = function(query) {
  const q = query.toLowerCase();
  const filtered = notebooks.filter(nb => nb.title.toLowerCase().includes(q));
  const grid = document.getElementById('allNotebooksGrid');
  if (grid) {
    grid.innerHTML = filtered.map(nb => getNotebookCardHTML(nb)).join('');
    if (window.lucide) window.lucide.createIcons();
  }
}

window.handleCreateNotebook = function() {
  activeNotebookId = createNotebook();
  currentPageIndex = 0;
  render();
}

window.openNotebook = function(id) {
  activeNotebookId = id;
  currentPageIndex = 0;
  selectedElementId = null;
  activeTool = 'select';
  render();
}

window.renameNotebook = function(e, id, currentTitle) {
  e.stopPropagation();
  const newTitle = prompt('Enter new notebook name:', currentTitle);
  if (newTitle && newTitle.trim()) {
    updateNotebook(id, { title: newTitle.trim() });
  }
}

window.deleteNotebookWrapper = function(e, id) {
  e.stopPropagation();
  deleteNotebook(id);
}

window.toggleTheme = function() {
  theme = theme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', theme);
  saveState();
  render();
}

// --- EDITOR ---
function renderEditor() {
  const nb = getActiveNotebook();
  if (!nb) return;

  let html = `
    <div class="editor-container" style="background: ${nb.coverColor}">
      <header class="editor-header">
        <div class="header-left">
          <button class="btn btn-icon" onclick="closeNotebook()">
            <i data-lucide="arrow-left"></i>
          </button>
          <input type="text" class="notebook-title-input" value="${nb.title}" onblur="updateNotebookTitle(this.value)">
        </div>

        <div class="header-center page-nav">
          <button class="page-btn" onclick="turnPage('prev')" ${currentPageIndex === 0 ? 'disabled' : ''}>
            <i data-lucide="chevron-left"></i>
          </button>
          <span>Page ${currentPageIndex + 1} of ${MAX_PAGES}</span>
          <button class="page-btn" onclick="turnPage('next')" ${currentPageIndex === MAX_PAGES - 1 ? 'disabled' : ''}>
            <i data-lucide="chevron-right"></i>
          </button>
        </div>

        <div class="header-right">
          <span style="font-size: 0.8rem; color: var(--text-muted)">All Changes Synced</span>
          <button class="btn btn-icon" onclick="toggleSettings()">
            <i data-lucide="settings"></i>
          </button>
        </div>
      </header>

      <div class="settings-panel glass-panel" id="settingsPanel">
        <h3 style="margin-bottom: 1rem">Notebook Settings</h3>
        <div class="settings-group">
          <label>Workspace Background</label>
          <input type="color" class="color-picker" value="${nb.coverColor}" oninput="updateNotebookCover(this.value)">
        </div>
      </div>

      <div class="workspace" id="workspace" onclick="handleWorkspaceClick(event)">
        <div class="notebook-page-container page-theme-light">
          <div class="notebook-page-content" id="pageContent" style="width: 100%; height: 100%; position: absolute; top: 0; left: 0;">
            ${renderPageElements(nb.pages[currentPageIndex].elements)}
          </div>
        </div>
      </div>

      <div class="floating-toolbar glass-panel">
        <button class="tool-btn ${activeTool === 'select' ? 'active' : ''}" onclick="setActiveTool('select')" title="Select / Move">
          <div style="transform: rotate(-45deg); font-size: 20px">&uarr;</div>
        </button>
        <button class="tool-btn ${activeTool === 'text' ? 'active' : ''}" onclick="setActiveTool('text')" title="Add Text">
          <i data-lucide="type"></i>
        </button>
        <label class="tool-btn" title="Add Photo" style="cursor: pointer;">
          <i data-lucide="image"></i>
          <input type="file" accept="image/*" style="display: none;" onchange="handleImageUpload(event)">
        </label>
      </div>
    </div>
  `;
  appContainer.innerHTML = html;
  
  // Attach event listeners for drag/resize
  attachInteractionListeners();
}

window.closeNotebook = function() {
  activeNotebookId = null;
  selectedElementId = null;
  render();
}

window.updateNotebookTitle = function(val) {
  if (val.trim()) updateNotebook(activeNotebookId, { title: val.trim() });
}

window.updateNotebookCover = function(color) {
  updateNotebook(activeNotebookId, { coverColor: color });
}

window.turnPage = function(dir) {
  if (dir === 'next' && currentPageIndex < MAX_PAGES - 1) currentPageIndex++;
  else if (dir === 'prev' && currentPageIndex > 0) currentPageIndex--;
  selectedElementId = null;
  render();
}

window.toggleSettings = function() {
  const panel = document.getElementById('settingsPanel');
  panel.classList.toggle('active');
}

window.setActiveTool = function(tool) {
  activeTool = tool;
  if (tool !== 'select') selectedElementId = null;
  render();
}

window.handleWorkspaceClick = function(e) {
  if (e.target.id === 'pageContent') {
    if (activeTool === 'text') {
      const rect = e.target.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const nb = getActiveNotebook();
      const elements = nb.pages[currentPageIndex].elements;
      
      const newElement = {
        id: generateId(),
        type: 'text',
        x,
        y,
        width: 250,
        height: 50,
        content: '',
        fontFamily: 'Inter',
        fontSize: 16,
        color: '#000000',
        bold: false,
        italic: false,
        underline: false,
        align: 'left',
        zIndex: elements.length + 1
      };
      
      elements.push(newElement);
      updatePageElements(elements);
      activeTool = 'select';
      selectedElementId = newElement.id;
      render();
    } else {
      selectedElementId = null;
      render();
    }
  }
}

window.handleImageUpload = function(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    const nb = getActiveNotebook();
    const elements = nb.pages[currentPageIndex].elements;
    elements.push({
      id: generateId(),
      type: 'image',
      x: 100,
      y: 100,
      width: 300,
      height: 300,
      src: event.target.result,
      zIndex: elements.length + 1
    });
    updatePageElements(elements);
    activeTool = 'select';
    render();
  };
  reader.readAsDataURL(file);
}

function renderPageElements(elements) {
  return elements.map(el => {
    const isSelected = selectedElementId === el.id;
    let controls = '';
    
    if (isSelected && activeTool === 'select') {
      let formatControls = '';
      if (el.type === 'text') {
        formatControls = `
          <select onchange="updateElementProp('${el.id}', 'fontFamily', this.value)" style="font-family: ${el.fontFamily}">
            ${FONTS.map(f => `<option value="${f}" ${el.fontFamily === f ? 'selected' : ''} style="font-family: ${f}">${f}</option>`).join('')}
          </select>
          <input type="number" value="${el.fontSize}" onchange="updateElementProp('${el.id}', 'fontSize', parseInt(this.value))" style="width: 50px;">
          <input type="color" value="${el.color}" onchange="updateElementProp('${el.id}', 'color', this.value)">
          <button onclick="updateElementProp('${el.id}', 'bold', ${!el.bold})"><i data-lucide="bold" style="width:14px; height:14px;"></i></button>
          <button onclick="updateElementProp('${el.id}', 'italic', ${!el.italic})"><i data-lucide="italic" style="width:14px; height:14px;"></i></button>
          <button onclick="updateElementProp('${el.id}', 'underline', ${!el.underline})"><i data-lucide="underline" style="width:14px; height:14px;"></i></button>
          <button onclick="updateElementProp('${el.id}', 'align', 'left')"><i data-lucide="align-left" style="width:14px; height:14px;"></i></button>
          <button onclick="updateElementProp('${el.id}', 'align', 'center')"><i data-lucide="align-center" style="width:14px; height:14px;"></i></button>
          <button onclick="updateElementProp('${el.id}', 'align', 'right')"><i data-lucide="align-right" style="width:14px; height:14px;"></i></button>
        `;
      }
      controls = `
        <div class="element-controls glass-panel">
          ${formatControls}
          <button style="color:red;" onclick="deleteElement('${el.id}'); render();">Delete</button>
        </div>
        <div class="resize-handle br" onmousedown="startResize(event, '${el.id}')"></div>
      `;
    }

    let contentHtml = '';
    if (el.type === 'text') {
      const styles = `
        font-family: ${el.fontFamily}, var(--font-inter);
        font-size: ${el.fontSize}px;
        color: ${el.color};
        font-weight: ${el.bold ? 'bold' : 'normal'};
        font-style: ${el.italic ? 'italic' : 'normal'};
        text-decoration: ${el.underline ? 'underline' : 'none'};
        text-align: ${el.align};
      `;
      contentHtml = `
        <div class="text-element" style="${styles}" 
          contenteditable="${isSelected}" 
          onblur="updateElementProp('${el.id}', 'content', this.innerHTML)">
          ${el.content}
        </div>
      `;
    } else if (el.type === 'image') {
      contentHtml = `<img src="${el.src}" class="image-element" draggable="false">`;
    }

    return `
      <div class="page-element" id="el-${el.id}" 
           style="left: ${el.x}px; top: ${el.y}px; width: ${el.width}px; height: ${el.height}px; z-index: ${el.zIndex}; border: ${isSelected ? '2px dashed var(--accent-color)' : '2px solid transparent'};"
           onmousedown="startDrag(event, '${el.id}')"
           onclick="selectElement(event, '${el.id}')">
        ${controls}
        ${contentHtml}
      </div>
    `;
  }).join('');
}

window.updateElementProp = function(id, prop, val) {
  updateElement(id, { [prop]: val });
  // Minor hack: if we're updating text content via onblur, don't re-render immediately to avoid focus loss issues
  if (prop !== 'content') {
    render();
  }
}

window.selectElement = function(e, id) {
  e.stopPropagation();
  if (activeTool === 'select' && selectedElementId !== id) {
    selectedElementId = id;
    render();
  }
}

// Drag & Resize Logic
let dragState = null;

window.startDrag = function(e, id) {
  if (activeTool !== 'select') return;
  // Ignore clicks on controls or resize handle
  if (e.target.closest('.element-controls') || e.target.classList.contains('resize-handle')) return;
  
  if (selectedElementId !== id) {
    selectedElementId = id;
    render(); // force render to show bounds
  }

  const elNode = document.getElementById('el-' + id);
  if (!elNode) return;
  
  const rect = elNode.getBoundingClientRect();
  dragState = {
    type: 'drag',
    id: id,
    offsetX: e.clientX - rect.left,
    offsetY: e.clientY - rect.top
  };
}

window.startResize = function(e, id) {
  e.stopPropagation();
  const elNode = document.getElementById('el-' + id);
  if (!elNode) return;
  const rect = elNode.getBoundingClientRect();
  dragState = {
    type: 'resize',
    id: id,
    startX: e.clientX,
    startY: e.clientY,
    startWidth: rect.width,
    startHeight: rect.height
  };
}

function attachInteractionListeners() {
  const workspace = document.getElementById('workspace');
  if (!workspace) return;
  
  workspace.onmousemove = (e) => {
    if (!dragState) return;
    
    const pageContent = document.getElementById('pageContent');
    const pageRect = pageContent.getBoundingClientRect();
    
    if (dragState.type === 'drag') {
      let newX = e.clientX - pageRect.left - dragState.offsetX;
      let newY = e.clientY - pageRect.top - dragState.offsetY;
      
      const elNode = document.getElementById('el-' + dragState.id);
      if (elNode) {
        elNode.style.left = newX + 'px';
        elNode.style.top = newY + 'px';
      }
    } else if (dragState.type === 'resize') {
      let dx = e.clientX - dragState.startX;
      let dy = e.clientY - dragState.startY;
      
      const elNode = document.getElementById('el-' + dragState.id);
      if (elNode) {
        elNode.style.width = Math.max(50, dragState.startWidth + dx) + 'px';
        elNode.style.height = Math.max(30, dragState.startHeight + dy) + 'px';
      }
    }
  };
  
  workspace.onmouseup = (e) => {
    if (!dragState) return;
    const elNode = document.getElementById('el-' + dragState.id);
    if (elNode) {
      if (dragState.type === 'drag') {
        updateElement(dragState.id, {
          x: parseInt(elNode.style.left) || 0,
          y: parseInt(elNode.style.top) || 0
        });
      } else if (dragState.type === 'resize') {
        updateElement(dragState.id, {
          width: parseInt(elNode.style.width) || 50,
          height: parseInt(elNode.style.height) || 30
        });
      }
    }
    dragState = null;
  };
  
  workspace.onmouseleave = workspace.onmouseup;
}

// Bootstrap
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  init();
});

function init() {
  render();
}
