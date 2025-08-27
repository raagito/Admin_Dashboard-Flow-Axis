// Declare necessary variables and functions
let showModal
let showCustomAlert
let getStatusText
let updateAllTables
let updateDashboard
let saveDataToStorage
let calculatePlannedBudget
let calculatePersonnelStatus
let calculatePersonnelCosts
let calculateMaterialsCosts
let calculateOtherCosts
let updatePersonnelHours
let updatePersonnelCards

// Create task progress actions
function createTaskProgressActions(task) {
  const actions = document.createElement("div")
  actions.className = "task-progress"

  const steps = [
    { status: "pending", label: "Pendiente", icon: "⏳" },
    { status: "in-progress", label: "Trabajando", icon: "🔄" },
    { status: "completed", label: "Completado", icon: "✅" },
  ]

  steps.forEach((step, index) => {
    const stepBtn = document.createElement("button")
    stepBtn.className = "progress-step"
    stepBtn.innerHTML = `${step.icon}`
    stepBtn.title = step.label
    stepBtn.onclick = (e) => {
      e.stopPropagation()
      changeTaskStatus(task.id, step.status)
    }

    if (task.status === step.status) {
      stepBtn.classList.add("active", "current")
    } else if (steps.findIndex((s) => s.status === task.status) > index) {
      stepBtn.classList.add("completed")
    } else {
      stepBtn.classList.add("pending")
    }

    actions.appendChild(stepBtn)
  })

  return actions
}

// Create action buttons with same size as progress steps
function createActionButtons(type, id) {
  const container = document.createElement("div")
  container.className = "action-buttons"

  // Edit button
  const editBtn = document.createElement("button")
  editBtn.className = "action-btn edit"
  editBtn.innerHTML = "✏️"
  editBtn.title = "Editar"
  editBtn.onclick = () => showModal(`${type}Modal`, id)

  // Delete button
  const deleteBtn = document.createElement("button")
  deleteBtn.className = "action-btn delete"
  deleteBtn.innerHTML = "🗑️"
  deleteBtn.title = "Eliminar"

  switch (type) {
    case "task":
      deleteBtn.onclick = () => deleteTask(id)
      break
    case "personnel":
      deleteBtn.onclick = () => deletePersonnel(id)
      break
    case "material":
      deleteBtn.onclick = () => deleteMaterial(id)
      break
    case "cost":
      deleteBtn.onclick = () => deleteCost(id)
      break
  }

  container.appendChild(editBtn)
  container.appendChild(deleteBtn)

  return container
}

// Change task status with confirmations
function changeTaskStatus(taskId, newStatus) {
  const task = window.tasks.find((t) => t.id === taskId)
  if (!task || task.status === newStatus) return

  if (task.status === "completed" && newStatus !== "completed") {
    showCustomAlert(
      "Confirmar Cambio de Estado",
      `La tarea "${task.name}" está completada.
¿Estás seguro de que quieres cambiarla a "${getStatusText(newStatus)}"?
Esto afectará los ingresos reales del proyecto.`,
      "warning",
      [
        {
          text: "Atrás",
          class: "btn-secondary",
        },
        {
          text: "Sí, quiero volver a realizar esta tarea",
          class: "btn-warning",
          callback: () => {
            executeStatusChange(task, newStatus)
          },
        },
      ],
    )
  } else {
    executeStatusChange(task, newStatus)
  }
}

function executeStatusChange(task, newStatus) {
  task.status = newStatus

  switch (newStatus) {
    case "pending":
      task.progress = 0
      task.actualHours = 0
      break
    case "in-progress":
      task.progress = 50
      task.actualHours = 0
      break
    case "completed":
      task.progress = 100
      task.actualHours = task.estimatedHours
      break
  }

  updateAllTables()
  updateDashboard()
  saveDataToStorage()
  showCustomAlert("Éxito", `Tarea cambiada a ${getStatusText(newStatus)}`, "success")
}

// Update tasks table
function updateTasksTable() {
  const tbody = document.getElementById("tasksTableBody")
  const table = document.getElementById("tasksTable")
  const emptyState = document.getElementById("tasksEmptyState")

  if (window.tasks.length === 0) {
    table.style.display = "none"
    emptyState.style.display = "block"
    return
  }

  table.style.display = "table"
  emptyState.style.display = "none"
  tbody.innerHTML = ""

  window.tasks.forEach((task) => {
    const assignedNames = task.assignedPersonnel
      .map((id) => {
        const person = window.personnel.find((p) => p.id === id)
        return person ? person.name : "N/A"
      })
      .join(", ")

    const totalCost = calculatePlannedBudget(task)

    const row = document.createElement("tr")
    row.innerHTML = `
            <td>${task.id}</td>
            <td class="expandable" title="${task.name}">${task.name}</td>
            <td class="expandable" title="${assignedNames}">${assignedNames}</td>
            <td>${task.estimatedHours}h</td>
            <td>$${totalCost.toLocaleString()}</td>
            <td><span class="status status-${task.status.replace("-", "")}">${getStatusText(task.status)}</span></td>
            <td></td>
        `

    // Add action buttons and progress actions to last cell
    const actionsCell = row.cells[row.cells.length - 1]
    const actionButtons = createActionButtons("task", task.id)
    const progressActions = createTaskProgressActions(task)

    actionsCell.appendChild(actionButtons)
    actionsCell.appendChild(progressActions)

    tbody.appendChild(row)
  })
}

// Update personnel table
function updatePersonnelTable() {
  const tbody = document.getElementById("personnelTableBody")
  const table = document.getElementById("personnelTable")

  if (window.personnel.length === 0) {
    table.style.display = "none"
    return
  }

  table.style.display = "table"
  tbody.innerHTML = ""

  window.personnel.forEach((person) => {
    const dailyHours = person.assignedHours / 5
    const hasOvertime = dailyHours > 8
    const status = calculatePersonnelStatus(person)
    const effectiveRate = hasOvertime ? person.hourlyRate * 2 : person.hourlyRate

    const row = document.createElement("tr")
    if (hasOvertime) {
      row.classList.add("overtime")
    }

    row.innerHTML = `
            <td>${person.id}</td>
            <td class="expandable" title="${person.name}">${person.name}</td>
            <td class="expandable" title="${person.specialty}">${person.specialty}</td>
            <td>$${person.hourlyRate}${hasOvertime ? ` → $${effectiveRate}` : ""}</td>
            <td>${person.assignedHours}h (${dailyHours.toFixed(1)}h/día)</td>
            <td><span class="status status-${status}">${getStatusText(status)}</span></td>
            <td></td>
        `

    // Add action buttons to last cell
    const actionsCell = row.cells[row.cells.length - 1]
    const actionButtons = createActionButtons("personnel", person.id)
    actionsCell.appendChild(actionButtons)

    tbody.appendChild(row)
  })
}

// Update materials table
function updateMaterialsTable() {
  const tbody = document.getElementById("materialsTableBody")
  const table = document.getElementById("materialsTable")
  const emptyState = document.getElementById("materialsEmptyState")

  if (window.materials.length === 0) {
    table.style.display = "none"
    emptyState.style.display = "block"
    return
  }

  table.style.display = "table"
  emptyState.style.display = "none"
  tbody.innerHTML = ""

  window.materials.forEach((material) => {
    const availability =
      material.stockType === "service"
        ? "Servicio (Mensual)"
        : material.stockType === "unlimited"
          ? "Ilimitado"
          : `${material.quantity} ${material.unit}`

    const row = document.createElement("tr")
    row.innerHTML = `
            <td>${material.id}</td>
            <td class="expandable" title="${material.name}">${material.name}</td>
            <td class="expandable" title="${material.type}">${material.type}</td>
            <td>$${material.costPerUnit}${material.stockType === "units" ? `/${material.unit}` : material.stockType === "service" ? "/mes" : ""}</td>
            <td>${availability}</td>
            <td></td>
        `

    // Add action buttons to last cell
    const actionsCell = row.cells[row.cells.length - 1]
    const actionButtons = createActionButtons("material", material.id)
    actionsCell.appendChild(actionButtons)

    tbody.appendChild(row)
  })
}

// Update costs table
function updateCostsTable() {
  const tbody = document.getElementById("costsTableBody")
  const table = document.getElementById("costsTable")
  const emptyState = document.getElementById("costsEmptyState")

  if (window.otherCosts.length === 0) {
    table.style.display = "none"
    emptyState.style.display = "block"
    return
  }

  table.style.display = "table"
  emptyState.style.display = "none"
  tbody.innerHTML = ""

  window.otherCosts.forEach((cost) => {
    const total = cost.costPerUnit * cost.quantity
    const row = document.createElement("tr")
    row.innerHTML = `
            <td>${cost.id}</td>
            <td class="expandable" title="${cost.description}">${cost.description}</td>
            <td class="expandable" title="${cost.category}">${cost.category}</td>
            <td>$${cost.costPerUnit}</td>
            <td>${cost.quantity}</td>
            <td>$${total.toLocaleString()}</td>
            <td></td>
        `

    // Add action buttons to last cell
    const actionsCell = row.cells[row.cells.length - 1]
    const actionButtons = createActionButtons("cost", cost.id)
    actionsCell.appendChild(actionButtons)

    tbody.appendChild(row)
  })
}

// Update recent tasks table
function updateRecentTasksTable() {
  const tbody = document.getElementById("recentTasksTable")
  const table = document.getElementById("dashboardTable")
  const emptyState = document.getElementById("dashboardEmptyState")

  if (window.tasks.length === 0) {
    table.style.display = "none"
    emptyState.style.display = "block"
    return
  }

  table.style.display = "table"
  emptyState.style.display = "none"
  tbody.innerHTML = ""

  const recentTasks = window.tasks.slice(-5)

  recentTasks.forEach((task) => {
    const assignedNames = task.assignedPersonnel
      .map((id) => {
        const person = window.personnel.find((p) => p.id === id)
        return person ? person.name : "N/A"
      })
      .join(", ")

    const totalCost = calculatePlannedBudget(task)

    const row = document.createElement("tr")
    row.innerHTML = `
            <td class="expandable" title="${task.name}">${task.name}</td>
            <td class="expandable" title="${assignedNames}">${assignedNames}</td>
            <td>
                <div class="progress" style="width: 100px;">
                    <div class="progress-bar" style="width: ${task.progress}%"></div>
                </div>
                ${task.progress}%
            </td>
            <td>$${totalCost.toLocaleString()}</td>
            <td><span class="status status-${task.status.replace("-", "")}">${getStatusText(task.status)}</span></td>
            <td></td>
        `

    // Add progress actions to last cell
    const actionsCell = row.cells[row.cells.length - 1]
    const progressActions = createTaskProgressActions(task)
    actionsCell.appendChild(progressActions)

    tbody.appendChild(row)
  })
}

// Update reports
function updateReports() {
  const personnelCost = calculatePersonnelCosts()
  const materialsCost = calculateMaterialsCosts()
  const otherCostTotal = calculateOtherCosts()

  document.getElementById("personnelCostReport").textContent = `$${personnelCost.actual.toLocaleString()}`
  document.getElementById("materialsCostReport").textContent = `$${materialsCost.actual.toLocaleString()}`
  document.getElementById("otherCostReport").textContent = `$${otherCostTotal.actual.toLocaleString()}`

  // Update variance indicators
  updateVarianceIndicator("personnelVariance", personnelCost.planned, personnelCost.actual)
  updateVarianceIndicator("materialsVariance", materialsCost.planned, materialsCost.actual)
  updateVarianceIndicator("otherVariance", otherCostTotal.planned, otherCostTotal.actual)

  // Update overtime table
  updateOvertimeTable()
}

// Update variance indicator
function updateVarianceIndicator(elementId, planned, actual) {
  const element = document.getElementById(elementId)
  const variance = planned > 0 ? ((actual - planned) / planned) * 100 : 0
  const isOver = variance > 0

  element.innerHTML = `<span class="${isOver ? "negative" : "positive"}">
        ${isOver ? "+" : ""}${variance.toFixed(1)}% vs planificado
    </span>`
}

// Update overtime table
function updateOvertimeTable() {
  const tbody = document.getElementById("overtimeTableBody")
  const table = document.getElementById("overtimeTable")
  const emptyState = document.getElementById("reportsEmptyState")

  const overtimePersonnel = window.personnel.filter((person) => person.assignedHours > 40)

  if (overtimePersonnel.length === 0 && window.tasks.length === 0) {
    table.style.display = "none"
    emptyState.style.display = "block"
    return
  }

  table.style.display = "table"
  emptyState.style.display = "none"
  tbody.innerHTML = ""

  overtimePersonnel.forEach((person) => {
    const dailyHours = person.assignedHours / 5
    const overtimeHours = Math.max(0, dailyHours - 8)
    const adjustedSalary = person.hourlyRate * 2
    const assignedTasks = window.tasks.filter((task) => task.assignedPersonnel.includes(person.id))

    const row = document.createElement("tr")
    row.innerHTML = `
            <td>${person.name}</td>
            <td>${person.specialty}</td>
            <td>${dailyHours.toFixed(1)}h</td>
            <td>${overtimeHours.toFixed(1)}h</td>
            <td>$${person.hourlyRate} → $${adjustedSalary}</td>
            <td>${assignedTasks.length} tareas</td>
        `
    tbody.appendChild(row)
  })

  if (overtimePersonnel.length === 0) {
    const row = document.createElement("tr")
    row.innerHTML = `
            <td colspan="6" style="text-align: center; color: #666;">
                No hay personal con horas extras
            </td>
        `
    tbody.appendChild(row)
  }
}

// Delete functions with custom alerts
function deleteTask(taskId) {
  const task = window.tasks.find((t) => t.id === taskId)
  if (!task) return

  showCustomAlert(
    "Confirmar Eliminación",
    `¿Estás seguro de que quieres eliminar la tarea "${task.name}"?
Esta acción no se puede deshacer.`,
    "warning",
    [
      {
        text: "Cancelar",
        class: "btn-secondary",
      },
      {
        text: "Eliminar",
        class: "btn-danger",
        callback: () => {
          window.tasks = window.tasks.filter((t) => t.id !== taskId)
          updatePersonnelHours()
          updateAllTables()
          updateDashboard()
          saveDataToStorage()
          showCustomAlert("Éxito", "Tarea eliminada exitosamente", "success")
        },
      },
    ],
  )
}

function deletePersonnel(personnelId) {
  const person = window.personnel.find((p) => p.id === personnelId)
  if (!person) return

  showCustomAlert(
    "Confirmar Eliminación",
    `¿Estás seguro de que quieres eliminar a "${person.name}"?
Esta acción no se puede deshacer.`,
    "warning",
    [
      {
        text: "Cancelar",
        class: "btn-secondary",
      },
      {
        text: "Eliminar",
        class: "btn-danger",
        callback: () => {
          window.personnel = window.personnel.filter((p) => p.id !== personnelId)
          updateAllTables()
          updatePersonnelCards()
          saveDataToStorage()
          showCustomAlert("Éxito", "Personal eliminado exitosamente", "success")
        },
      },
    ],
  )
}

function deleteMaterial(materialId) {
  const material = window.materials.find((m) => m.id === materialId)
  if (!material) return

  showCustomAlert(
    "Confirmar Eliminación",
    `¿Estás seguro de que quieres eliminar el recurso "${material.name}"?
Esta acción no se puede deshacer.`,
    "warning",
    [
      {
        text: "Cancelar",
        class: "btn-secondary",
      },
      {
        text: "Eliminar",
        class: "btn-danger",
        callback: () => {
          window.materials = window.materials.filter((m) => m.id !== materialId)
          updateAllTables()
          saveDataToStorage()
          showCustomAlert("Éxito", "Recurso eliminado exitosamente", "success")
        },
      },
    ],
  )
}

function deleteCost(costId) {
  const cost = window.otherCosts.find((c) => c.id === costId)
  if (!cost) return

  showCustomAlert(
    "Confirmar Eliminación",
    `¿Estás seguro de que quieres eliminar el costo "${cost.description}"?
Esta acción no se puede deshacer.`,
    "warning",
    [
      {
        text: "Cancelar",
        class: "btn-secondary",
      },
      {
        text: "Eliminar",
        class: "btn-danger",
        callback: () => {
          window.otherCosts = window.otherCosts.filter((c) => c.id !== costId)
          updateAllTables()
          saveDataToStorage()
          showCustomAlert("Éxito", "Costo eliminado exitosamente", "success")
        },
      },
    ],
  )
}
