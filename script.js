// Employee data storage
let employees = JSON.parse(localStorage.getItem('employees')) || [];
let currentEditId = null;
let currentSortField = 'name';
let currentSortDirection = 'asc';
let currentView = 'table'; // 'table' or 'card'
let filteredEmployees = [];

// DOM elements
const employeeForm = document.getElementById('employee-form');
const editForm = document.getElementById('edit-form');
const employeeTableBody = document.getElementById('employee-table-body');
const employeeCardsContainer = document.getElementById('employee-cards');
const totalEmployeesEl = document.getElementById('total-employees');
const avgSalaryEl = document.getElementById('avg-salary');
const totalDepartmentsEl = document.getElementById('total-departments');
const maxSalaryEl = document.getElementById('max-salary');
const employeeCountEl = document.getElementById('employee-count');
const editModal = document.getElementById('edit-modal');
const detailsModal = document.getElementById('details-modal');
const closeEditBtn = document.getElementById('close-edit');
const closeDetailsBtn = document.getElementById('close-details');
const departmentFilter = document.getElementById('department-filter');
const salaryFilter = document.getElementById('salary-filter');
const salaryFilterValue = document.getElementById('salary-filter-value');
const applyFiltersBtn = document.getElementById('apply-filters');
const resetFiltersBtn = document.getElementById('reset-filters');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const toggleViewBtn = document.getElementById('toggle-view');
const exportDataBtn = document.getElementById('export-data');
const tableView = document.getElementById('table-view');
const cardView = document.getElementById('card-view');
const viewOptions = document.querySelectorAll('.view-option');

// Initialize the application
function init() {
    renderEmployees();
    updateStats();
    populateDepartmentFilter();
    setupEventListeners();
    
    // Add some sample data if empty
    if (employees.length === 0) {
        addSampleData();
    }
}

// Set up event listeners
function setupEventListeners() {
    employeeForm.addEventListener('submit', addEmployee);
    editForm.addEventListener('submit', updateEmployee);
    closeEditBtn.addEventListener('click', () => editModal.style.display = 'none');
    closeDetailsBtn.addEventListener('click', () => detailsModal.style.display = 'none');
    applyFiltersBtn.addEventListener('click', applyFilters);
    resetFiltersBtn.addEventListener('click', resetFilters);
    searchBtn.addEventListener('click', searchEmployees);
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') searchEmployees();
    });
    toggleViewBtn.addEventListener('click', toggleView);
    exportDataBtn.addEventListener('click', exportData);
    
    // Salary filter value display
    salaryFilter.addEventListener('input', () => {
        salaryFilterValue.textContent = $${parseInt(salaryFilter.value).toLocaleString()}+;
    });
    
    // View options
    viewOptions.forEach(option => {
        option.addEventListener('click', () => {
            viewOptions.forEach(opt => opt.classList.remove('active'));
            option.classList.add('active');
            currentView = option.dataset.view;
            toggleView();
        });
    });
    
    // Table header sorting
    document.querySelectorAll('th[data-sort]').forEach(th => {
        th.addEventListener('click', () => {
            const field = th.dataset.sort;
            if (currentSortField === field) {
                currentSortDirection = currentSortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                currentSortField = field;
                currentSortDirection = 'asc';
            }
            
            // Update arrow indicator
            document.querySelectorAll('th[data-sort]').forEach(header => {
                header.innerHTML = header.innerHTML.replace(' ↗', '').replace(' ↘', '');
            });
            th.innerHTML += currentSortDirection === 'asc' ? ' ↗' : ' ↘';
            
            sortEmployees();
            renderEmployees();
        });
    });
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === editModal) editModal.style.display = 'none';
        if (e.target === detailsModal) detailsModal.style.display = 'none';
    });
}

// Add sample data for demonstration
function addSampleData() {
    const sampleEmployees = [
        { 
            id: 1001, 
            name: 'John Smith', 
            email: 'john.smith@company.com',
            position: 'HR Manager', 
            department: 'HR', 
            salary: 75000,
            startDate: '2020-05-15',
            skills: ['Recruitment', 'Employee Relations', 'Training'],
            remote: false
        },
        { 
            id: 1002, 
            name: 'Emily Johnson', 
            email: 'emily.j@company.com',
            position: 'Senior Developer', 
            department: 'IT', 
            salary: 95000,
            startDate: '2019-08-22',
            skills: ['JavaScript', 'React', 'Node.js', 'AWS'],
            remote: true
        },
        { 
            id: 1003, 
            name: 'Michael Brown', 
            email: 'michael.b@company.com',
            position: 'Financial Analyst', 
            department: 'Finance', 
            salary: 68000,
            startDate: '2021-01-10',
            skills: ['Financial Modeling', 'Excel', 'Data Analysis'],
            remote: false
        },
        { 
            id: 1004, 
            name: 'Sarah Davis', 
            email: 'sarah.d@company.com',
            position: 'Marketing Specialist', 
            department: 'Marketing', 
            salary: 62000,
            startDate: '2022-03-05',
            skills: ['Social Media', 'Content Creation', 'SEO'],
            remote: true
        },
        { 
            id: 1005, 
            name: 'Robert Wilson', 
            email: 'robert.w@company.com',
            position: 'Sales Manager', 
            department: 'Sales', 
            salary: 85000,
            startDate: '2018-11-12',
            skills: ['Negotiation', 'CRM', 'Business Development'],
            remote: false
        }
    ];
    
    employees = [...employees, ...sampleEmployees];
    saveEmployees();
    renderEmployees();
    updateStats();
}

// Add new employee
function addEmployee(e) {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const position = document.getElementById('position').value;
    const department = document.getElementById('department').value;
    const salary = document.getElementById('salary').value;
    const startDate = document.getElementById('start-date').value;
    const skills = document.getElementById('skills').value.split(',').map(skill => skill.trim()).filter(skill => skill);
    const remote = document.getElementById('remote').checked;
    
    const newEmployee = {
        id: Date.now(), // Using timestamp as ID
        name,
        email,
        position,
        department,
        salary: parseFloat(salary),
        startDate,
        skills,
        remote
    };
    
    employees.push(newEmployee);
    saveEmployees();
    renderEmployees();
    updateStats();
    
    // Reset form
    employeeForm.reset();
    
    // Show success message
    alert('Employee added successfully!');
}

// Render employees based on current view
function renderEmployees() {
    const employeesToRender = filteredEmployees.length > 0 ? filteredEmployees : employees;
    
    if (currentView === 'table') {
        renderTableView(employeesToRender);
    } else {
        renderCardView(employeesToRender);
    }
    
    employeeCountEl.textContent = (${employeesToRender.length} employees);
}

// Render table view
function renderTableView(employeesToRender) {
    employeeTableBody.innerHTML = '';
    
    if (employeesToRender.length === 0) {
        employeeTableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center;">No employees found. Add some employees or adjust your filters.</td>
            </tr>
        `;
        return;
    }
    
    employeesToRender.forEach(employee => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${employee.name}</td>
            <td>${employee.position}</td>
            <td>${employee.department}</td>
            <td>$${employee.salary.toLocaleString()}</td>
            <td>${formatDate(employee.startDate)}</td>
            <td>${employee.skills.map(skill => <span class="skill-tag">${skill}</span>).join('')}</td>
            <td class="actions-cell">
                <button class="btn-view" onclick="viewEmployee(${employee.id})">View</button>
                <button class="btn-edit" onclick="openEditModal(${employee.id})">Edit</button>
                <button class="btn-delete" onclick="deleteEmployee(${employee.id})">Delete</button>
            </td>
        `;
        employeeTableBody.appendChild(row);
    });
}

// Render card view
function renderCardView(employeesToRender) {
    employeeCardsContainer.innerHTML = '';
    
    if (employeesToRender.length === 0) {
        employeeCardsContainer.innerHTML = `
            <div class="no-results">
                No employees found. Add some employees or adjust your filters.
            </div>
        `;
        return;
    }
    
    employeesToRender.forEach(employee => {
        const card = document.createElement('div');
        card.className = 'employee-card';
        card.innerHTML = `
            <h3>${employee.name} ${employee.remote ? '<span class="remote-badge">Remote</span>' : ''}</h3>
            <p><strong>Position:</strong> ${employee.position}</p>
            <p><strong>Department:</strong> ${employee.department}</p>
            <p><strong>Salary:</strong> $${employee.salary.toLocaleString()}</p>
            <p><strong>Start Date:</strong> ${formatDate(employee.startDate)}</p>
            <p><strong>Skills:</strong> ${employee.skills.map(skill => <span class="skill-tag">${skill}</span>).join('')}</p>
            <div class="card-actions">
                <button class="btn-view" onclick="viewEmployee(${employee.id})">View</button>
                <button class="btn-edit" onclick="openEditModal(${employee.id})">Edit</button>
                <button class="btn-delete" onclick="deleteEmployee(${employee.id})">Delete</button>
            </div>
        `;
        employeeCardsContainer.appendChild(card);
    });
}

// View employee details
function viewEmployee(id) {
    const employee = employees.find(emp => emp.id === id);
    
    if (employee) {
        const detailsContent = document.getElementById('employee-details');
        detailsContent.innerHTML = `
            <div class="employee-details-content">
                <h2>${employee.name} ${employee.remote ? '<span class="remote-badge">Remote</span>' : ''}</h2>
                <p><strong>Email:</strong> ${employee.email}</p>
                <p><strong>Position:</strong> ${employee.position}</p>
                <p><strong>Department:</strong> ${employee.department}</p>
                <p><strong>Salary:</strong> $${employee.salary.toLocaleString()}</p>
                <p><strong>Start Date:</strong> ${formatDate(employee.startDate)}</p>
                <p><strong>Skills:</strong> ${employee.skills.map(skill => <span class="skill-tag">${skill}</span>).join('')}</p>
            </div>
        `;
        
        detailsModal.style.display = 'flex';
    }
}

// Open edit modal
function openEditModal(id) {
    const employee = employees.find(emp => emp.id === id);
    
    if (employee) {
        document.getElementById('edit-id').value = employee.id;
        document.getElementById('edit-name').value = employee.name;
        document.getElementById('edit-email').value = employee.email;
        document.getElementById('edit-position').value = employee.position;
        document.getElementById('edit-department').value = employee.department;
        document.getElementById('edit-salary').value = employee.salary;
        document.getElementById('edit-start-date').value = employee.startDate;
        document.getElementById('edit-skills').value = employee.skills.join(', ');
        document.getElementById('edit-remote').checked = employee.remote;
        
        currentEditId = id;
        editModal.style.display = 'flex';
    }
}

// Update employee
function updateEmployee(e) {
    e.preventDefault();
    
    const name = document.getElementById('edit-name').value;
    const email = document.getElementById('edit-email').value;
    const position = document.getElementById('edit-position').value;
    const department = document.getElementById('edit-department').value;
    const salary = document.getElementById('edit-salary').value;
    const startDate = document.getElementById('edit-start-date').value;
    const skills = document.getElementById('edit-skills').value.split(',').map(skill => skill.trim()).filter(skill => skill);
    const remote = document.getElementById('edit-remote').checked;
    
    const index = employees.findIndex(emp => emp.id === currentEditId);
    
    if (index !== -1) {
        employees[index] = {
            id: currentEditId,
            name,
            email,
            position,
            department,
            salary: parseFloat(salary),
            startDate,
            skills,
            remote
        };
        
        saveEmployees();
        renderEmployees();
        updateStats();
        editModal.style.display = 'none';
        
        // Show success message
        alert('Employee updated successfully!');
    }
}

// Delete employee
function deleteEmployee(id) {
    if (confirm('Are you sure you want to delete this employee?')) {