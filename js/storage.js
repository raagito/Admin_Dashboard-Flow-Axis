// Local Storage Functions
function saveDataToStorage() {
  const data = {
    tasks: window.tasks || [],
    personnel: window.personnel || [],
    materials: window.materials || [],
    otherCosts: window.otherCosts || [],
    projectData: window.projectData || { name: "Flow Axis Project", startDate: new Date(), budget: 0 },
    lastUpdated: new Date().toISOString(),
  }
  localStorage.setItem("flowAxisData", JSON.stringify(data))
}

function loadDataFromStorage() {
  const savedData = localStorage.getItem("flowAxisData")
  if (savedData) {
    try {
      const data = JSON.parse(savedData)
      window.tasks = data.tasks || []
      window.personnel = data.personnel || []
      window.materials = data.materials || []
      window.otherCosts = data.otherCosts || []
      window.projectData = data.projectData || { name: "Flow Axis Project", startDate: new Date(), budget: 0 }
      if (typeof updatePersonnelHours === "function") {
        updatePersonnelHours()
      } else {
        console.error("updatePersonnelHours is not declared")
      }
    } catch (error) {
      console.error("Error loading data from storage:", error)
      if (typeof showCustomAlert === "function") {
        showCustomAlert("Error", "Hubo un problema al cargar los datos guardados", "error")
      } else {
        console.error("showCustomAlert is not declared")
      }
    }
  }
}

// Declare the functions if they are not already declared
function updatePersonnelHours() {
  // Implementation for updating personnel hours
  console.log("Updating personnel hours")
}

function showCustomAlert(title, message, type) {
  // Implementation for showing custom alert
  console.log(`Alert: ${title} - ${message} (Type: ${type})`)
}
