const { invoke } = window.__TAURI__.core;

class StickyNotesApp {
  constructor() {
    this.notes = new Map();
    this.noteIdCounter = 0;
    this.colors = ['yellow', 'pink', 'green', 'blue', 'purple'];
    this.currentColorIndex = 0;
    this.draggedNote = null;
    this.dragOffset = { x: 0, y: 0 };

    this.init();
  }

  init() {
    this.setupEventListeners();
    this.loadNotesFromStorage();

    // Create first note if no notes exist
    if (this.notes.size === 0) {
      this.createNote();
    }
  }

  setupEventListeners() {
    document.getElementById('new-note').addEventListener('click', () => this.createNote());
    document.getElementById('clear-all').addEventListener('click', () => this.clearAllNotes());

    // Global mouse events for dragging
    document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    document.addEventListener('mouseup', () => this.handleMouseUp());
  }

  createNote(data = null) {
    const noteId = `note-${++this.noteIdCounter}`;
    const template = document.getElementById('note-template');
    const noteElement = template.content.cloneNode(true).querySelector('.note');

    // Set note ID and color
    noteElement.id = noteId;
    noteElement.classList.add(this.colors[this.currentColorIndex]);
    this.currentColorIndex = (this.currentColorIndex + 1) % this.colors.length;

    // Position the note
    const container = document.getElementById('notes-container');
    const existingNotes = container.querySelectorAll('.note');
    const offsetX = (existingNotes.length % 5) * 30;
    const offsetY = (existingNotes.length % 5) * 30;

    noteElement.style.left = `${50 + offsetX}px`;
    noteElement.style.top = `${50 + offsetY}px`;

    // Add to container
    container.appendChild(noteElement);

    // Setup note data
    const noteData = data || {
      id: noteId,
      text: '',
      x: 50 + offsetX,
      y: 50 + offsetY,
      color: noteElement.classList[1],
      minimized: false,
      created: new Date().toISOString()
    };

    if (data) {
      noteElement.style.left = `${data.x}px`;
      noteElement.style.top = `${data.y}px`;
      noteElement.querySelector('.note-text').value = data.text;
      noteElement.className = `note ${data.color}`;
      if (data.minimized) {
        noteElement.classList.add('minimized');
      }
    }

    // Update date
    const dateEl = noteElement.querySelector('.note-date');
    const date = new Date(noteData.created);
    dateEl.textContent = date.toLocaleDateString();

    // Store note data
    this.notes.set(noteId, noteData);

    // Setup individual note event listeners
    this.setupNoteEventListeners(noteElement, noteId);

    // Save to storage
    this.saveNotesToStorage();

    // Focus on new note
    if (!data) {
      noteElement.querySelector('.note-text').focus();
    }
  }

  setupNoteEventListeners(noteElement, noteId) {
    const header = noteElement.querySelector('.note-header');
    const closeBtn = noteElement.querySelector('.note-close');
    const minimizeBtn = noteElement.querySelector('.note-minimize');
    const textArea = noteElement.querySelector('.note-text');

    // Drag functionality
    header.addEventListener('mousedown', (e) => this.handleMouseDown(e, noteElement));

    // Close button
    closeBtn.addEventListener('click', () => this.deleteNote(noteId));

    // Minimize button
    minimizeBtn.addEventListener('click', () => this.toggleMinimize(noteElement, noteId));

    // Text change
    textArea.addEventListener('input', () => {
      const noteData = this.notes.get(noteId);
      noteData.text = textArea.value;
      this.saveNotesToStorage();
    });

    // Bring to front on click
    noteElement.addEventListener('mousedown', () => {
      this.bringToFront(noteElement);
    });
  }

  handleMouseDown(e, noteElement) {
    if (e.target.closest('.note-actions')) return;

    this.draggedNote = noteElement;
    const rect = noteElement.getBoundingClientRect();
    const containerRect = noteElement.parentElement.getBoundingClientRect();

    this.dragOffset.x = e.clientX - rect.left;
    this.dragOffset.y = e.clientY - rect.top;

    noteElement.classList.add('dragging');
    this.bringToFront(noteElement);

    e.preventDefault();
  }

  handleMouseMove(e) {
    if (!this.draggedNote) return;

    const container = document.getElementById('notes-container');
    const containerRect = container.getBoundingClientRect();

    let newX = e.clientX - containerRect.left - this.dragOffset.x;
    let newY = e.clientY - containerRect.top - this.dragOffset.y;

    // Constrain to container bounds
    newX = Math.max(0, Math.min(newX, containerRect.width - this.draggedNote.offsetWidth));
    newY = Math.max(0, Math.min(newY, containerRect.height - this.draggedNote.offsetHeight));

    this.draggedNote.style.left = `${newX}px`;
    this.draggedNote.style.top = `${newY}px`;

    // Update stored position
    const noteId = this.draggedNote.id;
    const noteData = this.notes.get(noteId);
    if (noteData) {
      noteData.x = newX;
      noteData.y = newY;
    }
  }

  handleMouseUp() {
    if (this.draggedNote) {
      this.draggedNote.classList.remove('dragging');
      this.draggedNote = null;
      this.saveNotesToStorage();
    }
  }

  toggleMinimize(noteElement, noteId) {
    noteElement.classList.toggle('minimized');
    const noteData = this.notes.get(noteId);
    noteData.minimized = noteElement.classList.contains('minimized');
    this.saveNotesToStorage();
  }

  deleteNote(noteId) {
    const noteElement = document.getElementById(noteId);
    if (noteElement) {
      noteElement.style.animation = 'noteAppear 0.3s ease reverse';
      setTimeout(() => {
        noteElement.remove();
        this.notes.delete(noteId);
        this.saveNotesToStorage();
      }, 300);
    }
  }

  clearAllNotes() {
    if (!confirm('Are you sure you want to delete all notes?')) return;

    const container = document.getElementById('notes-container');
    container.innerHTML = '';
    this.notes.clear();
    this.saveNotesToStorage();
  }

  bringToFront(noteElement) {
    const allNotes = document.querySelectorAll('.note');
    allNotes.forEach(note => note.style.zIndex = '1');
    noteElement.style.zIndex = '100';
  }

  saveNotesToStorage() {
    const notesArray = Array.from(this.notes.values());
    localStorage.setItem('bttr-stickies-notes', JSON.stringify(notesArray));
  }

  loadNotesFromStorage() {
    const stored = localStorage.getItem('bttr-stickies-notes');
    if (stored) {
      try {
        const notesArray = JSON.parse(stored);
        notesArray.forEach(noteData => {
          this.noteIdCounter = Math.max(
            this.noteIdCounter,
            parseInt(noteData.id.replace('note-', ''))
          );
          this.createNote(noteData);
        });
      } catch (e) {
        console.error('Failed to load notes:', e);
      }
    }
  }
}

// Initialize app when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  new StickyNotesApp();
});