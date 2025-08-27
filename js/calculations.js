// Personnel status calculation
function calculatePersonnelStatus(person) {
  const assignedTasks = window.tasks.filter((task) => task.assignedPersonnel.includes(person.id))

  if (assignedTasks.length === 0) {
    return "available" // No tasks assigned
  }

  const hasInProgressTasks = assignedTasks.some((task) => task.status === "in-progress")
  const hasPendingTasks = assignedTasks.some((task) => task.status === "pending")

  if (hasInProgressTasks) {
    return "occupied" // Working on tasks
  } else if (hasPendingTasks) {
    return "available" // Tasks pending but not started
  } else {
    return "available" // All tasks completed, available again
  }
}

// Calculate personnel cost with overtime
function calculatePersonnelCostWithOvertime(person, hours) {
  const dailyHours = person.assignedHours / 5
  const baseRate = person.hourlyRate

  if (dailyHours > 8) {
    // Double salary for overtime personnel
    return baseRate * 2 * hours
  }
  return baseRate * hours
}

// Calculate costs based on status and overtime
function calculateTaskCost(task) {
  let totalCost = 0

  // Only count as real income if task is completed
  if (task.status !== "completed") {
    return 0
  }

  // Personnel cost with overtime calculation
  task.assignedPersonnel.forEach((personnelId) => {
    const person = window.personnel.find((p) => p.id === personnelId)
    if (person) {
      const hours = task.actualHours || task.estimatedHours
      totalCost += calculatePersonnelCostWithOvertime(person, hours)
    }
  })

  // Materials cost (services calculated monthly)
  task.materials.forEach((materialId) => {
    const material = window.materials.find((m) => m.id === materialId)
    if (material) {
      if (material.stockType === "service") {
        // Service costs are monthly
        totalCost += material.costPerUnit
      } else {
        totalCost += material.costPerUnit
      }
    }
  })

  // Other costs
  task.otherCosts.forEach((costId) => {
    const cost = window.otherCosts.find((c) => c.id === costId)
    if (cost) {
      totalCost += cost.costPerUnit * cost.quantity
    }
  })

  return totalCost
}

// Calculate planned budget (all tasks regardless of status)
function calculatePlannedBudget(task) {
  let totalCost = 0

  // Personnel cost with overtime calculation
  task.assignedPersonnel.forEach((personnelId) => {
    const person = window.personnel.find((p) => p.id === personnelId)
    if (person) {
      totalCost += calculatePersonnelCostWithOvertime(person, task.estimatedHours)
    }
  })

  // Materials cost
  task.materials.forEach((materialId) => {
    const material = window.materials.find((m) => m.id === materialId)
    if (material) {
      if (material.stockType === "service") {
        totalCost += material.costPerUnit
      } else {
        totalCost += material.costPerUnit
      }
    }
  })

  // Other costs
  task.otherCosts.forEach((costId) => {
    const cost = window.otherCosts.find((c) => c.id === costId)
    if (cost) {
      totalCost += cost.costPerUnit * cost.quantity
    }
  })

  return totalCost
}

// Calculate personnel costs with overtime
function calculatePersonnelCosts() {
  let plannedCost = 0
  let actualCost = 0

  window.tasks.forEach((task) => {
    task.assignedPersonnel.forEach((personnelId) => {
      const person = window.personnel.find((p) => p.id === personnelId)
      if (person) {
        plannedCost += calculatePersonnelCostWithOvertime(person, task.estimatedHours)
        if (task.status === "completed") {
          actualCost += calculatePersonnelCostWithOvertime(person, task.actualHours || task.estimatedHours)
        }
      }
    })
  })

  return { planned: plannedCost, actual: actualCost }
}

// Calculate materials costs
function calculateMaterialsCosts() {
  let plannedCost = 0
  let actualCost = 0

  window.tasks.forEach((task) => {
    task.materials.forEach((materialId) => {
      const material = window.materials.find((m) => m.id === materialId)
      if (material) {
        plannedCost += material.costPerUnit
        if (task.status === "completed") {
          actualCost += material.costPerUnit
        }
      }
    })
  })

  return { planned: plannedCost, actual: actualCost }
}

// Calculate other costs
function calculateOtherCosts() {
  let plannedCost = 0
  let actualCost = 0

  window.tasks.forEach((task) => {
    task.otherCosts.forEach((costId) => {
      const cost = window.otherCosts.find((c) => c.id === costId)
      if (cost) {
        const total = cost.costPerUnit * cost.quantity
        plannedCost += total
        if (task.status === "completed") {
          actualCost += total
        }
      }
    })
  })

  return { planned: plannedCost, actual: actualCost }
}
