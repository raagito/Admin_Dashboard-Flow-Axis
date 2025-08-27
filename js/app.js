// Data Storage Arrays - Initialize as global variables
window.tasks = []
window.personnel = []
window.materials = []
window.otherCosts = []
window.projectData = {
  name: "Flow Axis Project",
  startDate: new Date(),
  budget: 0,
}

// Declare missing functions
function loadDataFromStorage() {
  // Placeholder for loading data from storage
}

function closeAlert() {
  // Placeholder for closing alert
}

function showModal(modalId) {
  // Placeholder for showing modal
}

function updateReports() {
  // Placeholder for updating reports
}

function updatePersonnelCards() {
  // Placeholder for updating personnel cards
}

function showErrorAnimation(element) {
  // Placeholder for showing error animation
}

function showCustomAlert(title, message, type) {
  // Placeholder for showing custom alert
}

function validateNumber(value, min, max) {
  const num = Number.parseFloat(value)
  return !isNaN(num) && num >= min && num <= max
}

function checkOvertimeWarning(personnelId, estimatedHours) {
  // Placeholder for checking overtime warning
}

function saveDataToStorage() {
  // Placeholder for saving data to storage
}

function closeModal(modalId) {
  // Placeholder for closing modal
}

function validateName(name) {
  const regex = /^[a-zA-Z\s]+$/
  return regex.test(name)
}

function calculatePlannedBudget(task) {
  // Placeholder for calculating planned budget
  return (
    task.estimatedHours *
    task.assignedPersonnel.reduce((sum, personnelId) => {
      const personnel = window.personnel.find((p) => p.id === personnelId)
      return sum + (personnel ? personnel.hourlyRate : 0)
    }, 0)
  )
}

function calculateTaskCost(task) {
  // Placeholder for calculating task cost
  return (
    task.estimatedHours *
    task.assignedPersonnel.reduce((sum, personnelId) => {
      const personnel = window.personnel.find((p) => p.id === personnelId)
      return sum + (personnel ? personnel.hourlyRate : 0)
    }, 0)
  )
}

function updateRecentTasksTable() {
  // Placeholder for updating recent tasks table
}

function updateTasksTable() {
  // Placeholder for updating tasks table
}

function updatePersonnelTable() {
  // Placeholder for updating personnel table
}

function updateMaterialsTable() {
  // Placeholder for updating materials table
}

function updateCostsTable() {
  // Placeholder for updating costs table
}

// Initialize application
document.addEventListener("DOMContentLoaded", () => {
  loadDataFromStorage()
  updateDashboard()
  updateAllTables()
  initializeEventListeners()
})

// Initialize event listeners
function initializeEventListeners() {
  // Form submissions
  document.getElementById("taskForm").addEventListener("submit", handleTaskSubmit)
  document.getElementById("personnelForm").addEventListener("submit", handlePersonnelSubmit)
  document.getElementById("materialForm").addEventListener("submit", handleMaterialSubmit)
  document.getElementById("costForm").addEventListener("submit", handleCostSubmit)

  // Close modal when clicking outside
  window.onclick = (event) => {
    if (event.target.classList.contains("modal")) {
      event.target.style.display = "none"
    }
  }

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    // Escape key closes modals and alerts
    if (e.key === "Escape") {
      document.querySelectorAll(".modal").forEach((modal) => {
        modal.style.display = "none"
      })
      closeAlert()
    }

    // Ctrl+N for new task
    if (e.ctrlKey && e.key === "n") {
      e.preventDefault()
      showModal("taskModal")
    }
  })
}

// Navigation functions with transitions
function showSection(sectionId) {
  // Hide all sections
  document.querySelectorAll(".section").forEach((section) => {
    section.classList.remove("active")
  })

  // Remove active class from all nav links
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.remove("active")
  })

  // Show selected section with delay for smooth transition
  setTimeout(() => {
    document.getElementById(sectionId).classList.add("active")
  }, 100)

  // Add active class to clicked nav link
  // event.target.classList.add('active'); // Uncomment if needed

  // Update data if needed
  if (sectionId === "dashboard") {
    updateDashboard()
  } else if (sectionId === "reports") {
    updateReports()
  } else if (sectionId === "personnel") {
    updatePersonnelCards()
  }
}

// Form submission handlers
function handleTaskSubmit(e) {
  e.preventDefault()

  const taskId = document.getElementById("taskId").value
  const isEdit = taskId !== ""

  const taskName = document.getElementById("taskName").value.trim()
  const estimatedHours = Number.parseInt(document.getElementById("taskTime").value)

  // Validation
  if (!taskName) {
    showErrorAnimation(document.getElementById("taskName"))
    showCustomAlert("Error de Validación", "El nombre de la tarea es requerido", "error")
    return
  }

  if (!validateNumber(estimatedHours, 1, 1000)) {
    showErrorAnimation(document.getElementById("taskTime"))
    showCustomAlert("Error de Validación", "Las horas deben ser un número entre 1 y 1000", "error")
    return
  }

  const assignedPersonnel = Array.from(document.getElementById("taskPersonnel").selectedOptions).map((option) =>
    Number.parseInt(option.value),
  )

  // Check for overtime warnings
  if (!isEdit) {
    assignedPersonnel.forEach((personnelId) => {
      checkOvertimeWarning(personnelId, estimatedHours)
    })
  }

  const taskData = {
    name: taskName,
    assignedPersonnel: assignedPersonnel,
    estimatedHours: estimatedHours,
    materials: Array.from(document.getElementById("taskMaterials").selectedOptions).map((option) =>
      Number.parseInt(option.value),
    ),
    otherCosts: Array.from(document.getElementById("taskOtherCosts").selectedOptions).map((option) =>
      Number.parseInt(option.value),
    ),
    status: "pending", // Always start as pending
    description: document.getElementById("taskDescription").value.trim(),
  }

  if (isEdit) {
    // Update existing task
    const taskIndex = window.tasks.findIndex((t) => t.id === Number.parseInt(taskId))
    if (taskIndex !== -1) {
      const oldStatus = window.tasks[taskIndex].status
      window.tasks[taskIndex] = { ...window.tasks[taskIndex], ...taskData, status: oldStatus } // Keep existing status when editing
      showCustomAlert("Éxito", "Tarea actualizada exitosamente", "success")
    }
  } else {
    // Create new task
    const newTask = {
      id: window.tasks.length + 1,
      ...taskData,
      progress: 0,
      actualHours: 0,
    }
    window.tasks.push(newTask)
    showCustomAlert("Éxito", "Tarea creada exitosamente", "success")
  }

  updatePersonnelHours()
  updateAllTables()
  updateDashboard()
  saveDataToStorage()
  closeModal("taskModal")
}

function handlePersonnelSubmit(e) {
  e.preventDefault()

  const personnelId = document.getElementById("personnelId").value
  const isEdit = personnelId !== ""

  const personnelName = document.getElementById("personnelName").value.trim()
  const personnelRate = document.getElementById("personnelRate").value
  const personnelSpecialty = document.getElementById("personnelSpecialty").value.trim()

  // Validation
  if (!validateName(personnelName)) {
    showErrorAnimation(document.getElementById("personnelName"))
    showCustomAlert("Error de Validación", "El nombre solo puede contener letras y espacios", "error")
    return
  }

  if (!validateNumber(personnelRate, 0.01, 10000)) {
    showErrorAnimation(document.getElementById("personnelRate"))
    showCustomAlert("Error de Validación", "El costo por hora debe ser entre $0.01 y $10,000", "error")
    return
  }

  if (!validateName(personnelSpecialty)) {
    showErrorAnimation(document.getElementById("personnelSpecialty"))
    showCustomAlert("Error de Validación", "La especialidad solo puede contener letras y espacios", "error")
    return
  }

  const imageFile = document.getElementById("personnelImage").files[0]
  let imageData = null

  if (imageFile) {
    const reader = new FileReader()
    reader.onload = (e) => {
      imageData = e.target.result
      savePersonnelData(isEdit, personnelId, imageData)
    }
    reader.readAsDataURL(imageFile)
  } else {
    savePersonnelData(isEdit, personnelId, null)
  }
}

function savePersonnelData(isEdit, personnelId, imageData) {
  const personnelData = {
    name: document.getElementById("personnelName").value.trim(),
    hourlyRate: Number.parseFloat(document.getElementById("personnelRate").value),
    specialty: document.getElementById("personnelSpecialty").value.trim(),
    image: imageData,
  }

  if (isEdit) {
    // Update existing personnel
    const personnelIndex = window.personnel.findIndex((p) => p.id === Number.parseInt(personnelId))
    if (personnelIndex !== -1) {
      window.personnel[personnelIndex] = {
        ...window.personnel[personnelIndex],
        ...personnelData,
        image: imageData || window.personnel[personnelIndex].image,
      }
      showCustomAlert("Éxito", "Personal actualizado exitosamente", "success")
    }
  } else {
    // Create new personnel
    const newPersonnel = {
      id: window.personnel.length + 1,
      ...personnelData,
      assignedHours: 0,
    }
    window.personnel.push(newPersonnel)
    showCustomAlert("Éxito", "Personal agregado exitosamente", "success")
  }

  updateAllTables()
  updatePersonnelCards()
  saveDataToStorage()
  closeModal("personnelModal")
}

function handleMaterialSubmit(e) {
  e.preventDefault()

  const materialId = document.getElementById("materialId").value
  const isEdit = materialId !== ""

  const materialName = document.getElementById("materialName").value.trim()
  const materialType = document.getElementById("materialType").value.trim()
  const materialCost = document.getElementById("materialCost").value
  const stockType = document.getElementById("stockType").value

  // Validation
  if (!materialName) {
    showErrorAnimation(document.getElementById("materialName"))
    showCustomAlert("Error de Validación", "El nombre del recurso es requerido", "error")
    return
  }

  if (!materialType) {
    showErrorAnimation(document.getElementById("materialType"))
    showCustomAlert("Error de Validación", "El tipo de recurso es requerido", "error")
    return
  }

  if (!validateNumber(materialCost, 0, 1000000)) {
    showErrorAnimation(document.getElementById("materialCost"))
    showCustomAlert("Error de Validación", "El costo debe ser entre $0 y $1,000,000", "error")
    return
  }

  let quantity, unit
  if (stockType === "service") {
    quantity = 1
    unit = "servicio"
  } else if (stockType === "unlimited") {
    quantity = 999999
    unit = "ilimitado"
  } else {
    quantity = Number.parseInt(document.getElementById("materialQuantity").value)
    unit = document.getElementById("materialUnit").value.trim()

    if (!validateNumber(quantity, 0, 1000000)) {
      showErrorAnimation(document.getElementById("materialQuantity"))
      showCustomAlert("Error de Validación", "La cantidad debe ser entre 0 y 1,000,000", "error")
      return
    }

    if (!unit) {
      showErrorAnimation(document.getElementById("materialUnit"))
      showCustomAlert("Error de Validación", "La unidad de medida es requerida", "error")
      return
    }
  }

  const materialData = {
    name: materialName,
    type: materialType,
    costPerUnit: Number.parseFloat(materialCost),
    quantity: quantity,
    unit: unit,
    stockType: stockType,
  }

  if (isEdit) {
    // Update existing material
    const materialIndex = window.materials.findIndex((m) => m.id === Number.parseInt(materialId))
    if (materialIndex !== -1) {
      window.materials[materialIndex] = { ...window.materials[materialIndex], ...materialData }
      showCustomAlert("Éxito", "Recurso actualizado exitosamente", "success")
    }
  } else {
    // Create new material
    const newMaterial = {
      id: window.materials.length + 1,
      ...materialData,
    }
    window.materials.push(newMaterial)
    showCustomAlert("Éxito", "Recurso agregado exitosamente", "success")
  }

  updateAllTables()
  saveDataToStorage()
  closeModal("materialModal")
}

function handleCostSubmit(e) {
  e.preventDefault()

  const costId = document.getElementById("costId").value
  const isEdit = costId !== ""

  const costDescription = document.getElementById("costDescription").value.trim()
  const costCategory = document.getElementById("costCategory").value.trim()
  const costAmount = document.getElementById("costAmount").value
  const costQuantity = document.getElementById("costQuantity").value

  // Validation
  if (!costDescription) {
    showErrorAnimation(document.getElementById("costDescription"))
    showCustomAlert("Error de Validación", "La descripción es requerida", "error")
    return
  }

  if (!costCategory) {
    showErrorAnimation(document.getElementById("costCategory"))
    showCustomAlert("Error de Validación", "La categoría es requerida", "error")
    return
  }

  if (!validateNumber(costAmount, 0, 1000000)) {
    showErrorAnimation(document.getElementById("costAmount"))
    showCustomAlert("Error de Validación", "El costo debe ser entre $0 y $1,000,000", "error")
    return
  }

  if (!validateNumber(costQuantity, 1, 10000)) {
    showErrorAnimation(document.getElementById("costQuantity"))
    showCustomAlert("Error de Validación", "La cantidad debe ser entre 1 y 10,000", "error")
    return
  }

  const costData = {
    description: costDescription,
    category: costCategory,
    costPerUnit: Number.parseFloat(costAmount),
    quantity: Number.parseInt(costQuantity),
  }

  if (isEdit) {
    // Update existing cost
    const costIndex = window.otherCosts.findIndex((c) => c.id === Number.parseInt(costId))
    if (costIndex !== -1) {
      window.otherCosts[costIndex] = { ...window.otherCosts[costIndex], ...costData }
      showCustomAlert("Éxito", "Costo actualizado exitosamente", "success")
    }
  } else {
    // Create new cost
    const newCost = {
      id: window.otherCosts.length + 1,
      ...costData,
    }
    window.otherCosts.push(newCost)
    showCustomAlert("Éxito", "Costo agregado exitosamente", "success")
  }

  updateAllTables()
  saveDataToStorage()
  closeModal("costModal")
}

// Export data function
function exportData() {
  const data = {
    tasks: window.tasks,
    personnel: window.personnel,
    materials: window.materials,
    otherCosts: window.otherCosts,
    projectData: window.projectData,
    exportDate: new Date().toISOString(),
  }

  const dataStr = JSON.stringify(data, null, 2)
  const dataBlob = new Blob([dataStr], { type: "application/json" })

  const link = document.createElement("a")
  link.href = URL.createObjectURL(dataBlob)
  link.download = "flow-axis-data.json"
  link.click()

  showCustomAlert("Éxito", "Datos exportados exitosamente", "success")
}

// Update personnel assigned hours
function updatePersonnelHours() {
  // Reset all personnel hours
  window.personnel.forEach((person) => (person.assignedHours = 0))

  // Calculate hours from tasks
  window.tasks.forEach((task) => {
    task.assignedPersonnel.forEach((personnelId) => {
      const person = window.personnel.find((p) => p.id === personnelId)
      if (person) {
        person.assignedHours += task.estimatedHours
      }
    })
  })
}

// Update dashboard
function updateDashboard() {
  const totalBudget = window.tasks.reduce((sum, task) => sum + calculatePlannedBudget(task), 0)
  const actualCost = window.tasks.reduce((sum, task) => sum + calculateTaskCost(task), 0)

  const completedTasks = window.tasks.filter((task) => task.status === "completed").length
  const projectProgress = window.tasks.length > 0 ? (completedTasks / window.tasks.length) * 100 : 0

  const overtimePersonnel = window.personnel.filter((person) => person.assignedHours > 8 * 5).length

  // Update dashboard cards
  document.getElementById("totalBudget").textContent = `$${totalBudget.toLocaleString()}`
  document.getElementById("actualCost").textContent = `$${actualCost.toLocaleString()}`
  document.getElementById("projectProgress").textContent = `${Math.round(projectProgress)}%`
  document.getElementById("overtimeCount").textContent = overtimePersonnel

  // Update progress bar
  document.getElementById("progressBar").style.width = `${projectProgress}%`

  // Update cost variance
  const variance = totalBudget > 0 ? (actualCost / totalBudget) * 100 : 0
  const costVarianceElement = document.getElementById("costVariance")
  costVarianceElement.innerHTML = `<span class="${variance > 100 ? "negative" : "positive"}">${Math.round(variance)}% del presupuesto</span>`

  // Update recent tasks table
  updateRecentTasksTable()
}

// Update all tables
function updateAllTables() {
  updateTasksTable()
  updatePersonnelTable()
  updateMaterialsTable()
  updateCostsTable()
  updateRecentTasksTable()
}
