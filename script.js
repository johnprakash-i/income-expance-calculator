// ========================================
// INCOME EXPENSE CALCULATOR
// Complete CRUD Operations with Local Storage
// ========================================

// ========================================
// STATE MANAGEMENT
// ========================================

let transactions = [];
let editingId = null;
let currentFilter = 'all';

// ========================================
// DOM ELEMENTS
// ========================================

const transactionForm = document.getElementById('transactionForm');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeInputs = document.querySelectorAll('input[name="type"]');
const filterInputs = document.querySelectorAll('input[name="filter"]');
const submitBtn = document.getElementById('submitBtn');
const resetBtn = document.getElementById('resetBtn');
const transactionList = document.getElementById('transactionList');
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpenseEl = document.getElementById('totalExpense');
const netBalanceEl = document.getElementById('netBalance');

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    displayTransactions();
    updateSummary();
    setupEventListeners();
});

// ========================================
// EVENT LISTENERS
// ========================================

function setupEventListeners() {
    // Form submission
    transactionForm.addEventListener('submit', handleSubmit);
    
    // Reset button
    resetBtn.addEventListener('click', resetForm);
    
    // Filter change
    filterInputs.forEach(input => {
        input.addEventListener('change', handleFilterChange);
    });
}

// ========================================
// FORM HANDLING
// ========================================

function handleSubmit(e) {
    e.preventDefault();
    
    const description = descriptionInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const type = document.querySelector('input[name="type"]:checked').value;
    
    // Validation
    if (!description || !amount || amount <= 0) {
        showNotification('Please enter valid details', 'error');
        return;
    }
    
    if (editingId !== null) {
        // UPDATE existing transaction
        updateTransaction(editingId, description, amount, type);
        showNotification('Transaction updated successfully!', 'success');
    } else {
        // CREATE new transaction
        addTransaction(description, amount, type);
        showNotification('Transaction added successfully!', 'success');
    }
    
    resetForm();
    displayTransactions();
    updateSummary();
    saveToLocalStorage();
}

function resetForm() {
    transactionForm.reset();
    editingId = null;
    submitBtn.innerHTML = '<i class="fas fa-plus mr-2"></i>Add';
    submitBtn.classList.remove('bg-yellow-600', 'hover:bg-yellow-700');
    submitBtn.classList.add('bg-gradient-to-r', 'from-indigo-600', 'to-purple-600', 'hover:from-indigo-700', 'hover:to-purple-700');
    
    // Reset to income by default
    document.querySelector('input[name="type"][value="income"]').checked = true;
}

// ========================================
// CRUD OPERATIONS
// ========================================

// CREATE
function addTransaction(description, amount, type) {
    const transaction = {
        id: generateId(),
        description,
        amount,
        type,
        date: new Date().toISOString()
    };
    
    transactions.unshift(transaction); // Add to beginning of array
}

// READ (handled by displayTransactions function)

// UPDATE
function updateTransaction(id, description, amount, type) {
    const transaction = transactions.find(t => t.id === id);
    if (transaction) {
        transaction.description = description;
        transaction.amount = amount;
        transaction.type = type;
        transaction.date = new Date().toISOString();
    }
}

// DELETE
function deleteTransaction(id) {
    const index = transactions.findIndex(t => t.id === id);
    if (index !== -1) {
        transactions.splice(index, 1);
        displayTransactions();
        updateSummary();
        saveToLocalStorage();
        showNotification('Transaction deleted successfully!', 'success');
    }
}

// ========================================
// DISPLAY FUNCTIONS
// ========================================

function displayTransactions() {
    const filteredTransactions = getFilteredTransactions();
    
    if (filteredTransactions.length === 0) {
        displayEmptyState();
        return;
    }
    
    let html = '';
    
    filteredTransactions.forEach(transaction => {
        const isIncome = transaction.type === 'income';
        const bgColor = isIncome ? 'bg-green-50' : 'bg-red-50';
        const borderColor = isIncome ? 'border-green-200' : 'border-red-200';
        const textColor = isIncome ? 'text-green-700' : 'text-red-700';
        const iconColor = isIncome ? 'text-green-600' : 'text-red-600';
        const icon = isIncome ? 'fa-arrow-up' : 'fa-arrow-down';
        const sign = isIncome ? '+' : '-';
        
        const date = new Date(transaction.date);
        const formattedDate = date.toLocaleDateString('en-IN', { 
            day: '2-digit', 
            month: 'short', 
            year: 'numeric' 
        });
        
        html += `
            <div class="transaction-item ${bgColor} border-2 ${borderColor} rounded-xl lg:rounded-2xl p-4 md:p-5 lg:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 slide-in-right hover:shadow-lg">
                <div class="flex items-center gap-4 flex-1 w-full sm:w-auto">
                    <div class="w-14 h-14 md:w-16 md:h-16 ${isIncome ? 'bg-green-100' : 'bg-red-100'} rounded-full flex items-center justify-center flex-shrink-0">
                        <i class="fas ${icon} ${iconColor} text-xl md:text-2xl"></i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <h4 class="font-semibold text-gray-800 text-lg md:text-xl lg:text-2xl truncate">${transaction.description}</h4>
                        <p class="text-gray-500 text-sm md:text-base mt-1">
                            <i class="fas fa-calendar-alt mr-1"></i>${formattedDate}
                        </p>
                    </div>
                </div>
                <div class="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                    <span class="font-bold text-2xl md:text-3xl lg:text-4xl ${textColor}">${sign}₹${transaction.amount.toFixed(2)}</span>
                    <div class="flex gap-2 md:gap-3">
                        <button 
                            onclick="editTransaction('${transaction.id}')" 
                            class="bg-blue-500 hover:bg-blue-600 text-white w-11 h-11 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-xl transition-all duration-200 transform hover:scale-110 shadow-md hover:shadow-lg flex items-center justify-center"
                            title="Edit"
                        >
                            <i class="fas fa-edit text-base md:text-lg lg:text-xl"></i>
                        </button>
                        <button 
                            onclick="confirmDelete('${transaction.id}')" 
                            class="delete-btn bg-red-500 hover:bg-red-600 text-white w-11 h-11 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-xl transition-all duration-200 transform hover:scale-110 shadow-md hover:shadow-lg flex items-center justify-center"
                            title="Delete"
                        >
                            <i class="fas fa-trash text-base md:text-lg lg:text-xl"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    transactionList.innerHTML = html;
}

function displayEmptyState() {
    const filterText = currentFilter === 'all' ? 'transactions' : currentFilter + 's';
    
    transactionList.innerHTML = `
        <div class="empty-state text-center py-16 md:py-20 lg:py-24 text-gray-400">
            <i class="fas fa-inbox text-7xl md:text-8xl lg:text-9xl mb-4 md:mb-6"></i>
            <p class="text-xl md:text-2xl lg:text-3xl font-medium">No ${filterText} yet.</p>
            <p class="text-base md:text-lg lg:text-xl mt-2">Start by adding one!</p>
        </div>
    `;
}

// ========================================
// EDIT FUNCTIONALITY
// ========================================

function editTransaction(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;
    
    // Populate form
    descriptionInput.value = transaction.description;
    amountInput.value = transaction.amount;
    document.querySelector(`input[name="type"][value="${transaction.type}"]`).checked = true;
    
    // Update button
    editingId = id;
    submitBtn.innerHTML = '<i class="fas fa-save mr-2"></i>Update';
    submitBtn.classList.remove('bg-gradient-to-r', 'from-indigo-600', 'to-purple-600', 'hover:from-indigo-700', 'hover:to-purple-700');
    submitBtn.classList.add('bg-yellow-600', 'hover:bg-yellow-700');
    
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
    descriptionInput.focus();
}

// ========================================
// DELETE CONFIRMATION
// ========================================

function confirmDelete(id) {
    const transaction = transactions.find(t => t.id === id);
    if (!transaction) return;
    
    const confirmed = confirm(
        `Are you sure you want to delete this transaction?\n\n${transaction.description} - ₹${transaction.amount.toFixed(2)}`
    );
    
    if (confirmed) {
        deleteTransaction(id);
    }
}

// ========================================
// FILTER FUNCTIONALITY
// ========================================

function handleFilterChange(e) {
    currentFilter = e.target.value;
    displayTransactions();
}

function getFilteredTransactions() {
    if (currentFilter === 'all') {
        return transactions;
    }
    return transactions.filter(t => t.type === currentFilter);
}

// ========================================
// SUMMARY CALCULATIONS
// ========================================

function updateSummary() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const balance = income - expense;
    
    // Update DOM with animation
    animateValue(totalIncomeEl, income);
    animateValue(totalExpenseEl, expense);
    animateValue(netBalanceEl, balance);
}

function animateValue(element, value) {
    const formattedValue = '₹' + value.toFixed(2);
    element.textContent = formattedValue;
    element.classList.add('scale-110');
    setTimeout(() => {
        element.classList.remove('scale-110');
    }, 300);
}

// ========================================
// LOCAL STORAGE
// ========================================

function saveToLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function loadFromLocalStorage() {
    const stored = localStorage.getItem('transactions');
    if (stored) {
        transactions = JSON.parse(stored);
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function showNotification(message, type) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 md:top-6 right-4 md:right-6 px-6 md:px-8 py-4 md:py-5 rounded-xl md:rounded-2xl shadow-2xl text-white font-semibold text-base md:text-lg z-50 slide-in ${
        type === 'success' ? 'bg-green-500' : 'bg-red-500'
    }`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'} mr-2 text-xl md:text-2xl"></i>
        ${message}
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100px)';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ========================================
// GLOBAL FUNCTIONS (for onclick attributes)
// ========================================

window.editTransaction = editTransaction;
window.confirmDelete = confirmDelete;

console.log('✅ Income Expense Calculator Loaded Successfully!');