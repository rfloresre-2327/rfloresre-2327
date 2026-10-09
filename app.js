// 1. Gestión del Estado y Estructuras de Datos
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'todas';

// Selectores
const taskForm = document.getElementById('task-form');
const alertContainer = document.getElementById('alert-container');
const taskList = document.getElementById('task-list');
const filterBtns = document.querySelectorAll('.filter-btn');
const statsDiv = document.getElementById('estadisticas');

// 2. Captura y Validación de Datos
taskForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Intercepta el evento submit
    
    const titulo = document.getElementById('titulo').value.trim();
    const curso = document.getElementById('curso').value.trim();
    const fechaEntrega = document.getElementById('fechaEntrega').value;
    
    alertContainer.innerHTML = ''; 
    
    // Validar que la fecha sea posterior a la actual
    const fechaActual = new Date();
    fechaActual.setHours(0, 0, 0, 0);
    const fechaSeleccionada = new Date(fechaEntrega + 'T00:00:00');
    
    if (!titulo || !curso || !fechaEntrega) {
        mostrarAlerta('Error: Ningún campo puede estar vacío.');
        return;
    }
    
    if (fechaSeleccionada <= fechaActual) {
        mostrarAlerta('Error: La fecha de entrega debe ser estrictamente posterior a hoy.');
        return;
    }
    
    const newTask = {
        id: Date.now(),
        titulo,
        curso,
        fechaEntrega,
        completada: false
    };
    
    tasks.push(newTask);
    sincronizarStorage();
    taskForm.reset();
    renderTasks();
});

// Función para mostrar mensajes de error dinámicos
const mostrarAlerta = (mensaje) => {
    const div = document.createElement('div');
    div.className = 'alert';
    div.textContent = mensaje;
    alertContainer.appendChild(div);
    setTimeout(() => div.remove(), 4000);
};

// 3. Manipulación Dinámica del DOM y Métodos Iterativos
const renderTasks = () => {
    taskList.innerHTML = '';
    
    // Uso del método ES6+ filter() para la vista
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'pendientes') return !task.completada;
        if (currentFilter === 'completadas') return task.completada;
        return true;
    });
    
    // Renderizado usando Template Literals y Destructuring
    filteredTasks.forEach(task => {
        const { id, titulo, curso, fechaEntrega, completada } = task;
        
        const li = document.createElement('li');
        if (completada) li.classList.add('completada'); // Modifica CSS dinámicamente
        
        li.innerHTML = `
            <div class="task-info">
                <strong>${titulo}</strong> (${curso}) <br>
                <small>Fecha límite: ${fechaEntrega}</small>
            </div>
            <div class="task-actions">
                <button class="btn-toggle" onclick="toggleTask(${id})">${completada ? 'Deshacer' : 'Completar'}</button>
                <button class="btn-delete" onclick="deleteTask(${id})">Eliminar</button>
            </div>
        `;
        taskList.appendChild(li);
    });
    
    renderEstadisticas();
};

const renderEstadisticas = () => {
    // Uso del método ES6+ reduce() para estadísticas
    const stats = tasks.reduce((acc, task) => {
        task.completada ? acc.completadas++ : acc.pendientes++;
        return acc;
    }, { completadas: 0, pendientes: 0 });
    
    statsDiv.textContent = `Total: ${tasks.length} | Pendientes: ${stats.pendientes} | Completadas: ${stats.completadas}`;
};

// Funciones CRUD
const toggleTask = (id) => {
    // Uso del método ES6+ find()
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completada = !task.completada;
        sincronizarStorage();
        renderTasks();
    }
};

const deleteTask = (id) => {
    // Uso del método ES6+ filter() para la eliminación
    tasks = tasks.filter(t => t.id !== id);
    sincronizarStorage();
    renderTasks();
};

// Lógica de los filtros visuales (delegación simulada o eventos directos)
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        renderTasks();
    });
});

// 4. Persistencia de Datos
const sincronizarStorage = () => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
};

// Cargar y renderizar las tareas al desencadenar DOMContentLoaded
document.addEventListener('DOMContentLoaded', renderTasks);