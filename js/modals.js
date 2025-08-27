// Modal functions
function showModal(modalId, editId = null) {
  const modal = document.getElementById(modalId)
  modal.style.display = "block"

  // Reset form
  const form = modal.querySelector("form")
  if (form) form.reset()

  // Reset stock type for material modal
  if (modalId === "materialModal") {
    setStockType("units")
    const firstBtn = document.querySelector(".stock-type-btn")
    if (firstBtn) firstBtn.click()
  }

  // Handle edit mode
  if (editId) {
    if (modalId === "taskModal") {
      editTask(editId)
    } else if (modalId === "personnelModal") {
      editPersonnel(editId)
    } else if (modalId === "materialModal") {
      editMaterial(editId)
    } else if (modalId === "costModal") {
      editCost(editId)
    }
  } else {
    // Reset to create mode
    if (modalId === "taskModal") {
      document.getElementById("taskModalTitle").textContent = "Nueva Tarea"
      document.getElementById("taskSubmitBtn").textContent = "Crear Tarea"
      document.getElementById("taskId").value = ""
    } else if (modalId === "personnelModal") {
      document.getElementById("personnelModalTitle").textContent = "Nuevo Personal"
      document.getElementById("personnelSubmitBtn").textContent = "Agregar Personal"
      document.getElementById("personnelId").value = ""
    } else if (modalId === "materialModal") {
      document.getElementById("materialModalTitle").textContent = "Nuevo Recurso"
      document.getElementById("materialSubmitBtn").textContent = "Agregar Recurso"
      document.getElementById("materialId").value = ""
    } else if (modalId === "costModal") {
      document.getElementById("costModalTitle").textContent = "Nuevo Costo"
      document.getElementById("costSubmitBtn").textContent = "Agregar Costo"
      document.getElementById("costId").value = ""
    }
    populateTaskSelects()
  }
}

function closeModal(modalId) {
  document.getElementById(modalId).style.display = "none"
}

// Populate select options for task modal
function populateTaskSelects() {
  const personnelSelect = document.getElementById("taskPersonnel")
  const materialsSelect = document.getElementById("taskMaterials")
  const costsSelect = document.getElementById("taskOtherCosts")

  // Clear existing options
  personnelSelect.innerHTML = ""
  materialsSelect.innerHTML = ""
  costsSelect.innerHTML = ""

  // Populate personnel
  window.personnel.forEach((person) => {
    const option = document.createElement("option")
    option.value = person.id
    const dailyHours = person.assignedHours / 5
    const hasOvertime = dailyHours > 8
    const rate = hasOvertime ? person.hourlyRate * 2 : person.hourlyRate
    option.textContent = `${person.name} - ${person.specialty} ($${rate}/h${hasOvertime ? " - EXTRAS" : ""})`
    personnelSelect.appendChild(option)
  })

  // Populate materials
  window.materials.forEach((material) => {
    const option = document.createElement("option")
    option.value = material.id
    const availability =
      material.stockType === "service"
        ? "Servicio (Mensual)"
        : material.stockType === "unlimited"
          ? "Ilimitado"
          : `${material.quantity} ${material.unit}`
    option.textContent = `${material.name} - ${material.type} ($${material.costPerUnit}) - ${availability}`
    materialsSelect.appendChild(option)
  })

  // Populate other costs
  window.otherCosts.forEach((cost) => {
    const option = document.createElement("option")
    option.value = cost.id
    option.textContent = `${cost.description} - ${cost.category} ($${cost.costPerUnit})`
    costsSelect.appendChild(option)
  })
}

// Stock type management
function setStockType(type) {
  document.getElementById("stockType").value = type

  // Update button states
  document.querySelectorAll(".stock-type-btn").forEach((btn) => {
    btn.classList.remove("active")
  })
  event.target.classList.add("active")

  const stockFields = document.getElementById("stockFields")
  const quantityField = document.getElementById("materialQuantity")
  const unitField = document.getElementById("materialUnit")

  if (type === "service") {
    stockFields.style.display = "none"
    quantityField.value = 1
    unitField.value = "servicio"
    quantityField.required = false
    unitField.required = false
  } else if (type === "unlimited") {
    stockFields.style.display = "none"
    quantityField.value = 999999
    unitField.value = "ilimitado"
    quantityField.required = false
    unitField.required = false
  } else {
    stockFields.style.display = "grid"
    quantityField.value = ""
    unitField.value = ""
    quantityField.required = true
    unitField.required = true
  }
}

// Edit functions
function editTask(taskId) {
  const task = window.tasks.find((t) => t.id === taskId)
  if (!task) return

  document.getElementById("taskModalTitle").textContent = "Editar Tarea"
  document.getElementById("taskSubmitBtn").textContent = "Actualizar Tarea"
  document.getElementById("taskId").value = task.id
  document.getElementById("taskName").value = task.name
  document.getElementById("taskTime").value = task.estimatedHours
  document.getElementById("taskDescription").value = task.description

  populateTaskSelects()

  // Select assigned personnel
  const personnelSelect = document.getElementById("taskPersonnel")
  task.assignedPersonnel.forEach((id) => {
    const option = personnelSelect.querySelector(`option[value="${id}"]`)
    if (option) option.selected = true
  })

  // Select materials
  const materialsSelect = document.getElementById("taskMaterials")
  task.materials.forEach((id) => {
    const option = materialsSelect.querySelector(`option[value="${id}"]`)
    if (option) option.selected = true
  })

  // Select other costs
  const costsSelect = document.getElementById("taskOtherCosts")
  task.otherCosts.forEach((id) => {
    const option = costsSelect.querySelector(`option[value="${id}"]`)
    if (option) option.selected = true
  })
}

function editPersonnel(personnelId) {
  const person = window.personnel.find((p) => p.id === personnelId)
  if (!person) return

  document.getElementById("personnelModalTitle").textContent = "Editar Personal"
  document.getElementById("personnelSubmitBtn").textContent = "Actualizar Personal"
  document.getElementById("personnelId").value = person.id
  document.getElementById("personnelName").value = person.name
  document.getElementById("personnelRate").value = person.hourlyRate
  document.getElementById("personnelSpecialty").value = person.specialty

  if (person.image) {
    const preview = document.getElementById("personnelImagePreview")
    preview.src = person.image
    preview.style.display = "block"
  }
}

function editMaterial(materialId) {
  const material = window.materials.find((m) => m.id === materialId)
  if (!material) return

  document.getElementById("materialModalTitle").textContent = "Editar Recurso"
  document.getElementById("materialSubmitBtn").textContent = "Actualizar Recurso"
  document.getElementById("materialId").value = material.id
  document.getElementById("materialName").value = material.name
  document.getElementById("materialType").value = material.type
  document.getElementById("materialCost").value = material.costPerUnit

  // Set stock type
  setStockType(material.stockType || "units")

  if (material.stockType === "units") {
    document.getElementById("materialQuantity").value = material.quantity
    document.getElementById("materialUnit").value = material.unit
  }
}

function editCost(costId) {
  const cost = window.otherCosts.find((c) => c.id === costId)
  if (!cost) return

  document.getElementById("costModalTitle").textContent = "Editar Costo"
  document.getElementById("costSubmitBtn").textContent = "Actualizar Costo"
  document.getElementById("costId").value = cost.id
  document.getElementById("costDescription").value = cost.description
  document.getElementById("costCategory").value = cost.category
  document.getElementById("costAmount").value = cost.costPerUnit
  document.getElementById("costQuantity").value = cost.quantity
}
