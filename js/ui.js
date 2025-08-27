// Custom Alert System with Actions
function showCustomAlert(title, message, type = "info", actions = null) {
  const overlay = document.getElementById("alertOverlay")
  const titleEl = document.getElementById("alertTitle")
  const messageEl = document.getElementById("alertMessage")
  const iconEl = document.getElementById("alertIcon")
  const actionsEl = document.getElementById("alertActions")

  titleEl.textContent = title
  messageEl.textContent = message

  // Clear previous actions
  actionsEl.innerHTML = ""

  // Set icon and color based on type
  switch (type) {
    case "success":
      iconEl.textContent = "✅"
      titleEl.className = "alert-title alert-success"
      break
    case "error":
      iconEl.textContent = "❌"
      titleEl.className = "alert-title alert-error"
      break
    case "warning":
      iconEl.textContent = "⚠️"
      titleEl.className = "alert-title alert-warning"
      break
    default:
      iconEl.textContent = "ℹ️"
      titleEl.className = "alert-title alert-info"
  }

  // Add action buttons if provided
  if (actions) {
    actions.forEach((action) => {
      const button = document.createElement("button")
      button.className = `btn ${action.class || "btn-secondary"}`
      button.textContent = action.text
      button.onclick = () => {
        closeAlert()
        if (action.callback) action.callback()
      }
      actionsEl.appendChild(button)
    })
  } else {
    // Default OK button
    const okButton = document.createElement("button")
    okButton.className = "btn btn-primary"
    okButton.textContent = "OK"
    okButton.onclick = closeAlert
    actionsEl.appendChild(okButton)
  }

  overlay.style.display = "block"
}

function closeAlert() {
  document.getElementById("alertOverlay").style.display = "none"
}

// Error animation function
function showErrorAnimation(element) {
  element.classList.add("error-shake")
  setTimeout(() => {
    element.classList.remove("error-shake")
  }, 500)
}

// Validation functions
function validateName(name) {
  const nameRegex = /^[A-Za-zÀ-ÿ\s]+$/
  return nameRegex.test(name) && name.trim().length > 0
}

function validateNumber(value, min = 0, max = Number.POSITIVE_INFINITY) {
  const num = Number.parseFloat(value)
  return !isNaN(num) && num >= min && num <= max
}

// Personnel card functions
function updatePersonnelCards() {
  const container = document.getElementById("personnelCards")
  const emptyState = document.getElementById("personnelEmptyState")

  if (window.personnel.length === 0) {
    container.style.display = "none"
    emptyState.style.display = "block"
    return
  }

  container.style.display = "grid"
  emptyState.style.display = "none"
  container.innerHTML = ""

  window.personnel.forEach((person) => {
    const dailyHours = person.assignedHours / 5
    const hasOvertime = dailyHours > 8
    const status = window.calculatePersonnelStatus(person) // Declare calculatePersonnelStatus before using it
    const effectiveRate = hasOvertime ? person.hourlyRate * 2 : person.hourlyRate

    const cardContainer = document.createElement("div")
    cardContainer.className = "personnel-card-container"

    cardContainer.innerHTML = `
            <div class="personnel-card" onclick="flipCard(this)">
                <div class="card-face card-front">
                    <div class="personnel-avatar">
                        ${person.image ? `<img src="${person.image}" alt="${person.name}">` : person.name.charAt(0)}
                    </div>
                    <div class="personnel-name">${person.name}</div>
                </div>
                <div class="card-face card-back">
                    <div class="personnel-info">
                        <div class="info-item">
                            <span class="info-label">Especialidad:</span>
                            <span class="info-value">${person.specialty}</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Costo Base/Hora:</span>
                            <span class="info-value">$${person.hourlyRate}</span>
                        </div>
                        ${
                          hasOvertime
                            ? `
                        <div class="info-item">
                            <span class="info-label">Costo con Extras:</span>
                            <span class="info-value warning">$${effectiveRate}</span>
                        </div>
                        `
                            : ""
                        }
                        <div class="info-item">
                            <span class="info-label">Horas Asignadas:</span>
                            <span class="info-value ${hasOvertime ? "negative" : "positive"}">${person.assignedHours}h</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Horas/Día:</span>
                            <span class="info-value ${hasOvertime ? "negative" : "positive"}">${dailyHours.toFixed(1)}h</span>
                        </div>
                        <div class="info-item">
                            <span class="info-label">Estado:</span>
                            <span class="info-value">
                                <span class="status status-${status}">${getStatusText(status)}</span>
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        `

    container.appendChild(cardContainer)
  })
}

function flipCard(card) {
  card.classList.toggle("flipped")
}

// Image preview function
function previewImage(input, previewId) {
  const preview = document.getElementById(previewId)
  if (input.files && input.files[0]) {
    const reader = new FileReader()
    reader.onload = (e) => {
      preview.src = e.target.result
      preview.style.display = "block"
    }
    reader.readAsDataURL(input.files[0])
  }
}

// Get status text
function getStatusText(status) {
  const statusMap = {
    pending: "Pendiente",
    "in-progress": "Trabajando",
    completed: "Completado",
    available: "Disponible",
    occupied: "Ocupado",
    overdue: "Atrasado",
  }
  return statusMap[status] || status
}

// Check for overtime when assigning personnel
function checkOvertimeWarning(personnelId, additionalHours) {
  const person = window.personnel.find((p) => p.id === personnelId)
  if (!person) return

  const currentDailyHours = person.assignedHours / 5
  const newDailyHours = (person.assignedHours + additionalHours) / 5

  if (newDailyHours > 8) {
    const overtimeHours = newDailyHours - 8

    showCustomAlert(
      "Alerta de Horas Extra",
      `${person.name} trabajará ${newDailyHours.toFixed(1)} horas/día.
Esto incluye ${overtimeHours.toFixed(1)} horas extra diarias.
Su salario se duplicará: $${(person.hourlyRate * 2).toFixed(2)}/hora`,
      "warning",
    )
  }
}
