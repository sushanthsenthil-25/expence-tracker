const API_BASE_URL = "http://localhost:5000/api"

export const expenseAPI = {
  // Get all expenses
  getExpenses: async () => {
    const response = await fetch(`${API_BASE_URL}/expenses`)
    if (!response.ok) {
      throw new Error("Failed to fetch expenses")
    }
    return response.json()
  },

  // Create new expense
  createExpense: async (expense) => {
    const response = await fetch(`${API_BASE_URL}/expenses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(expense),
    })
    if (!response.ok) {
      throw new Error("Failed to create expense")
    }
    return response.json()
  },

  // Update expense
  updateExpense: async (id, expense) => {
    const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(expense),
    })
    if (!response.ok) {
      throw new Error("Failed to update expense")
    }
    return response.json()
  },

  // Delete expense
  deleteExpense: async (id) => {
    const response = await fetch(`${API_BASE_URL}/expenses/${id}`, {
      method: "DELETE",
    })
    if (!response.ok) {
      throw new Error("Failed to delete expense")
    }
  },
}
