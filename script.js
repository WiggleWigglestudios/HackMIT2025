const DB_NAME = "WidgetDashboard";
const DB_VERSION = 1;
const STORE_NAME = "widgets";
const WIDGETS_KEY = "mainWidgets";
let db;
let widgetCounter = 0;

// Widget templates with emojis and colors
const widgetTemplates = {
    small: [
    { text: '📊 Chart', bg: 'linear-gradient(135deg, #667eea, #764ba2)' },
    ],
    wide: [
    { text: '📈 Habits', bg: 'linear-gradient(135deg, #f093fb, #f5576c)' },
    ],
    tall: [
    { text: '📋 TODO', bg: 'linear-gradient(135deg, #4facfe, #00f2fe)' },
    ],
    big: [
    { text: '📅 Calendar', bg: 'linear-gradient(135deg, #43e97b, #38f9d7)' },
    ]
};

// Initialize IndexedDB (Note: Using variables for demo - this won't persist in Claude.ai)
let widgetData = JSON.parse(localStorage.getItem('widgetData') || '[]');

// Save widgets to storage
function saveWidgets() {
    const widgets = [];
    const mainGrid = document.getElementById('mainGrid');
    
    Array.from(mainGrid.children).forEach(widget => {
    if (widget.classList.contains('widget')) {
        const widgetInfo = {
        id: widget.dataset.id,
        type: widget.dataset.type,
        text: widget.dataset.originalText || widget.textContent.replace('×', '').trim(),
        background: widget.style.background || getDefaultBackground(widget.dataset.type)
        };

        // Save todo data if it's a todo widget
        if (widget.dataset.type === 'tall' && widget.querySelector('.todo-content')) {
        const todoItems = [];
        widget.querySelectorAll('.todo-item').forEach(item => {
            todoItems.push({
            text: item.querySelector('.todo-text').textContent,
            completed: item.classList.contains('completed')
            });
        });
        widgetInfo.todoData = todoItems;
        }

        widgets.push(widgetInfo);
    }
    });
    
    localStorage.setItem('widgetData', JSON.stringify(widgets));
}

// Load widgets from storage
function loadWidgets() {
    const savedWidgets = JSON.parse(localStorage.getItem('widgetData') || '[]');
    
    if (savedWidgets.length > 0) {
    savedWidgets.forEach(widgetInfo => {
        createMainWidget(widgetInfo.type, widgetInfo.text, widgetInfo.background, widgetInfo.id, widgetInfo.todoData);
    });
    updatePlaceholder();
    }
}

// Get default background for widget type
function getDefaultBackground(type) {
    const templates = widgetTemplates[type];
    return templates[0].bg;
}

// Add calendar function


// Create todo widget content
function createTodoWidget(widget, todoData = []) {
    widget.innerHTML = '';
    
    const todoContent = document.createElement('div');
    todoContent.className = 'todo-content';
    
    const todoHeader = document.createElement('div');
    todoHeader.className = 'todo-header';
    todoHeader.innerHTML = '📋 TODO List';
    
    const inputContainer = document.createElement('div');
    inputContainer.className = 'todo-input-container';
    
    const todoInput = document.createElement('input');
    todoInput.className = 'todo-input';
    todoInput.type = 'text';
    todoInput.placeholder = 'Add new task...';
    
    const todoList = document.createElement('div');
    todoList.className = 'todo-list';
    
    const todoStats = document.createElement('div');
    todoStats.className = 'todo-stats';
    
    // Add todo item function
    function addTodoItem(text, completed = false) {
    const todoItem = document.createElement('div');
    todoItem.className = `todo-item ${completed ? 'completed' : ''}`;
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = completed;
    
    const todoText = document.createElement('span');
    todoText.className = 'todo-text';
    todoText.textContent = text;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'todo-delete';
    deleteBtn.innerHTML = '•';
    
    checkbox.addEventListener('change', () => {
        todoItem.classList.toggle('completed', checkbox.checked);
        updateStats();
        saveWidgets();
    });
    
    deleteBtn.addEventListener('click', () => {
        todoItem.remove();
        updateStats();
        saveWidgets();
    });
    
    todoItem.appendChild(checkbox);
    todoItem.appendChild(todoText);
    todoItem.appendChild(deleteBtn);
    todoList.appendChild(todoItem);
    
    updateStats();
    saveWidgets();
    }
    // Add chart data
    window.addChartData = function(button, widgetId) {
    const input = button.previousElementSibling;
    const [label, value] = input.value.split(',').map(s => s.trim());
    if (label && !isNaN(value)) {
    const canvas = button.parentElement.previousElementSibling;
    const chart = JSON.parse(canvas.dataset.chartInstance);
    chart.data.labels.push(label);
    chart.data.datasets[0].data.push(Number(value));
    chart.update();
    input.value = '';
    announce(`Chart data "${label}: ${value}" added`);
    saveWidgets();
  }
};
    // Update stats function
    function updateStats() {
    const items = todoList.querySelectorAll('.todo-item');
    const completed = todoList.querySelectorAll('.todo-item.completed').length;
    const total = items.length;
    todoStats.textContent = total > 0 ? `${completed}/${total} completed` : 'No tasks yet';
    }
    
    // Input event listener
    todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && todoInput.value.trim()) {
        addTodoItem(todoInput.value.trim());
        todoInput.value = '';
    }
    });
    
    // Load existing todo data
    if (todoData && todoData.length > 0) {
    todoData.forEach(item => {
        addTodoItem(item.text, item.completed);
    });
    } else {
    updateStats();
    }
    
    inputContainer.appendChild(todoInput);
    todoContent.appendChild(todoHeader);
    todoContent.appendChild(inputContainer);
    todoContent.appendChild(todoList);
    todoContent.appendChild(todoStats);
    
    // Create delete button
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.innerHTML = "•";
    deleteBtn.onclick = function(e) {
    e.stopPropagation();
    widget.remove();
    saveWidgets();
    updatePlaceholder();
    };
    
    widget.appendChild(todoContent);
    widget.appendChild(deleteBtn);
}

// Create widget on main grid
function createMainWidget(type = "small", text = "New Widget", background = null, id = null, todoData = null) {
    const widget = document.createElement("div");
    widget.classList.add("widget", type);
    widget.dataset.type = type;
    widget.dataset.id = id || `widget-${++widgetCounter}`;
    widget.dataset.originalText = text;
    
    if (type === 'tall' && text.includes('TODO')) {
    // Create todo widget
    createTodoWidget(widget, todoData);
    } else {
    // Create regular widget
    const deleteBtn = document.createElement("button");
    deleteBtn.classList.add("delete-btn");
    deleteBtn.innerHTML = "•";
    deleteBtn.onclick = function(e) {
        e.stopPropagation();
        widget.remove();
        saveWidgets();
        updatePlaceholder();
    };
    widget.textContent = text;
    widget.appendChild(deleteBtn);
    }
    
    if (background) {
    widget.style.background = background;
    }
    document.getElementById("mainGrid").appendChild(widget);
    saveWidgets();
    updatePlaceholder();
}

// Update placeholder visibility
function updatePlaceholder() {
    const grid = document.getElementById('mainGrid');
    const placeholder = document.getElementById('placeholder');
    const hasWidgets = grid.children.length > 1;
    placeholder.style.display = hasWidgets ? 'none' : 'flex';
}



// Add drag event listeners to sidebar widgets
document.addEventListener('DOMContentLoaded', function() {
    let draggedElement = null;
    let isDraggingFromSidebar = false;
    let dropIndicator = null;
    const sidebarWidgets = document.querySelectorAll('.sidebar .widget');
    const mainGrid = document.getElementById('mainGrid');

    sidebarWidgets.forEach(widget => {
        widget.addEventListener('dragstart', function(e) {
            draggedElement = this;
            isDraggingFromSidebar = true;
            e.dataTransfer.effectAllowed = 'copy';
            this.classList.add('dragging');
        });
        widget.addEventListener('dragend', function(e) {
            this.classList.remove('dragging');
            draggedElement = null;
            isDraggingFromSidebar = false;
        });
    });

    // Function to make widgets in main grid draggable
    function makeWidgetDraggable(widget) {
        widget.draggable = true;

        widget.addEventListener('dragstart', function(e) {
            draggedElement = this;
            isDraggingFromSidebar = false;
            e.dataTransfer.effectAllowed = 'move';
            this.classList.add('dragging');

            // Hide element with slight delay to avoid immediate drag over detection
            setTimeout(() => { 
                this.style.display = 'none'; 
            }, 0);
        });

        widget.addEventListener('dragend', function(e) {
            this.classList.remove('dragging');
            this.style.display = '';
            draggedElement = null;
            removeDropIndicator();
        });
    }

   function createDropIndicator() {
        if (!dropIndicator) {
            dropIndicator = document.createElement('div');
            dropIndicator.className = 'widget drop-indicator';
            
            // Copy the class and size of the dragged element if it exists
            if (draggedElement) {
                dropIndicator.className = draggedElement.className + ' drop-indicator';
                dropIndicator.dataset.type = draggedElement.dataset.type;
            }
            
            dropIndicator.style.backgroundColor = 'rgba(0, 123, 255, 0.3)';
            dropIndicator.style.border = '2px dashed #007bff';
            dropIndicator.style.borderRadius = '10px';
            dropIndicator.style.opacity = '0.8';
            dropIndicator.textContent = 'Drop here';
            dropIndicator.style.textAlign = 'center';
            dropIndicator.style.display = 'flex';
            dropIndicator.style.alignItems = 'center';
            dropIndicator.style.justifyContent = 'center';
            dropIndicator.style.color = '#007bff';
            dropIndicator.style.fontWeight = 'bold';
        }
    }
       // Function to remove drop indicator
    function removeDropIndicator() {
        if (dropIndicator && dropIndicator.parentNode) {
            dropIndicator.parentNode.removeChild(dropIndicator);
        }
        dropIndicator=null;
    }
    // Handle dragover for the grid container
    mainGrid.addEventListener('dragover', function(e) {
        e.preventDefault();
        
        if (isDraggingFromSidebar) {
            e.dataTransfer.dropEffect = 'copy';
            this.classList.add('drag-over');
        } else {
            e.dataTransfer.dropEffect = 'move';
            handleGridDragOver(e);
        }
    });

    mainGrid.addEventListener('dragleave', function(e) {
        if (!this.contains(e.relatedTarget)) {
            this.classList.remove('drag-over');
            removeDropIndicator();
        }
    });

    mainGrid.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('drag-over');
        
        if (isDraggingFromSidebar && draggedElement && draggedElement.dataset.type) {
            // Handle dropping from sidebar (existing functionality)
            const type = draggedElement.dataset.type;
            const text = draggedElement.textContent;
            const templates = widgetTemplates[type];
            const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
            
            let newWidget=createMainWidget(type, randomTemplate.text, randomTemplate.bg);
            makeWidgetDraggable(newWidget)
        } else if (!isDraggingFromSidebar && draggedElement) {
            // Handle reordering within grid
            handleGridDrop(e);
        }
        
        removeDropIndicator();
    });

    

    // Function to handle drag over within grid
    function handleGridDragOver(e) {
        const afterElement = getDragAfterElement(mainGrid, e.clientY);
        removeDropIndicator();
        
        if (afterElement == null) {
            createDropIndicator(e);
            mainGrid.appendChild(dropIndicator);
        } else {
            createDropIndicator(e);
            mainGrid.insertBefore(dropIndicator, afterElement);
        }
    }

    // Function to handle drop within grid
    function handleGridDrop(e) {
        const afterElement = getDragAfterElement(mainGrid, e.clientY);
        
        if (afterElement == null) {
            mainGrid.appendChild(draggedElement);
        } else {
            mainGrid.insertBefore(draggedElement, afterElement);
        }
    }

    // Function to determine where to insert the dragged element
    function getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.widget:not(.dragging):not(.drop-indicator)')];
        
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }




    // Modified createMainWidget function to make new widgets draggable
    /*function createMainWidget(type, text, bg) {
        const widget = document.createElement('div');
        widget.className = 'widget';
        widget.dataset.type = type;
        widget.textContent = text;
        widget.style.backgroundColor = bg;
        
        // Make the new widget draggable
        makeWidgetDraggable(widget);
        
        mainGrid.appendChild(widget);
        
        // Save widgets after creating
        saveWidgets();
    }*/

    // Function to make existing widgets draggable (call this in loadWidgets)
    function makeExistingWidgetsDraggable() {
        const existingWidgets = mainGrid.querySelectorAll('.widget');
        existingWidgets.forEach(widget => {
            makeWidgetDraggable(widget);
        });
    }

    // Load widgets on page load
    loadWidgets();
    // Make existing loaded widgets draggable
    makeExistingWidgetsDraggable();

    // Optional: Add context menu for deleting widgets
    mainGrid.addEventListener('contextmenu', function(e) {
        const widget = e.target.closest('.widget');
        if (widget && confirm('Delete this widget?')) {
            e.preventDefault();
            widget.remove();
            saveWidgets(); // Save state after deletion
        }
    });
});
// Clear all widgets button
document.getElementById("clearAll").addEventListener("click", () => {
    if (confirm("Are you sure you want to clear all widgets?")) {
    const mainGrid = document.getElementById("mainGrid");
    const widgets = mainGrid.querySelectorAll('.widget');
    widgets.forEach(widget => widget.remove());
    saveWidgets();
    updatePlaceholder();
    }
});

//updatePlaceholder();

// Theme toggle slider
const themeToggle = document.getElementById("themeToggle");

// Load saved theme
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    themeToggle.checked = true;
}

themeToggle.addEventListener("change", () => {
    if (themeToggle.checked) {
    document.body.classList.add("dark");
    localStorage.setItem("theme", "dark");
    } else {
    document.body.classList.remove("dark");
    localStorage.setItem("theme", "light");
    }
});

// Neon Paintbrush Animation
const paths = document.querySelectorAll('#loader-svg path');

paths.forEach((path, index) => {
  const length = path.getTotalLength();
  path.style.strokeDasharray = length;
  path.style.strokeDashoffset = length;
  path.getBoundingClientRect(); // trigger reflow

  // Animate stroke drawing
  const duration = 0.45; // seconds
  const delay = index * 0.1; // small stagger for sequential effect
  path.style.transition = `stroke-dashoffset ${duration}s ease-in-out ${delay}s, stroke 0.5s ease-in-out`;
  path.style.strokeDashoffset = '0';

  // Glow pulse after drawing
  path.addEventListener('transitionend', () => {
    path.animate(
      [
        { filter: 'drop-shadow(0 0 8px #764ba2) drop-shadow(0 0 8px #667eea)' }, // previous colors: #ff6ec7 #7afcff
        { filter: 'drop-shadow(0 0 16px #764ba2) drop-shadow(0 0 16px #667eea)' }, // previous colors: #ff6ec7 #7afcff
        { filter: 'drop-shadow(0 0 8px #764ba2) drop-shadow(0 0 8px #667eea)' } // previous colors: #ff6ec7 #7afcff
      ],
      { duration: 800, iterations: 2 }
    );

    // Fade out loader after last path
    if (index === paths.length - 1) {
      setTimeout(() => {
        const loader = document.getElementById('text-loader');
        loader.style.transition = 'opacity 0.6s';
        loader.style.opacity = 0;
        setTimeout(() => {
          loader.style.display = 'none';
          document.getElementById('main-content').style.display = 'block';
        }, 600);
      }, 500);
    }
  });
});


// Initialize loader and then dashboard
/*
window.addEventListener('load', () => {
   
        loadWidgets();
        updatePlaceholder();
    
});*/

