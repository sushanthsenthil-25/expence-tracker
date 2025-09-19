const express = require("express")
const cors = require("cors")
const fs = require("fs").promises
const path = require("path")
const { v4: uuidv4 } = require("uuid")

const app = express()
const PORT = process.env.PORT || 5000
const DATA_FILE = path.join(__dirname, "data", "expenses.json")

// Middleware
app.use(cors())
app.use(express.json())

// Ensure data directory exists
const ensureDataDir = async () => {
  const dataDir = path.dirname(DATA_FILE)
  try {
    await fs.access(dataDir)
  } catch {
    await fs.mkdir(dataDir, { recursive: true })
  }
}

// Read expenses from file
const readExpenses = async () => {
  try {
    const data = await fs.readFile(DATA_FILE, "utf8")
    return JSON.parse(data)
  } catch (error) {
    // If file doesn't exist, return empty array
    return []
  }
}

// Write expenses to file
const writeExpenses = async (expenses) => {
  await ensureDataDir()
  await fs.writeFile(DATA_FILE, JSON.stringify(expenses, null, 2))
}

// Routes
app.get("/api/expenses", async (req, res) => {
  try {
    const expenses = await readExpenses()
    res.json(expenses)
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch expenses" })
  }
})

app.post("/api/expenses", async (req, res) => {
  try {
    const { amount, description, category, date, type } = req.body

    if (!amount || !description || !category) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    const expenses = await readExpenses()

    // Handle income vs expense - store negative amounts for expenses
    const finalAmount = type === "expense" ? -Math.abs(Number.parseFloat(amount)) : Math.abs(Number.parseFloat(amount))

    const newExpense = {
      id: uuidv4(),
      amount: finalAmount,
      description,
      category,
      date: date || new Date().toISOString().split("T")[0],
    }

    expenses.push(newExpense)
    await writeExpenses(expenses)

    res.status(201).json(newExpense)
  } catch (error) {
    res.status(500).json({ error: "Failed to create expense" })
  }
})

app.put("/api/expenses/:id", async (req, res) => {
  try {
    const { id } = req.params
    const { amount, description, category, date, type } = req.body

    const expenses = await readExpenses()
    const expenseIndex = expenses.findIndex((exp) => exp.id === id)

    if (expenseIndex === -1) {
      return res.status(404).json({ error: "Expense not found" })
    }

    // Handle income vs expense - store negative amounts for expenses
    const finalAmount = type === "expense" ? -Math.abs(Number.parseFloat(amount)) : Math.abs(Number.parseFloat(amount))

    expenses[expenseIndex] = {
      ...expenses[expenseIndex],
      amount: finalAmount,
      description: description || expenses[expenseIndex].description,
      category: category || expenses[expenseIndex].category,
      date: date || expenses[expenseIndex].date,
    }

    await writeExpenses(expenses)
    res.json(expenses[expenseIndex])
  } catch (error) {
    res.status(500).json({ error: "Failed to update expense" })
  }
})

app.delete("/api/expenses/:id", async (req, res) => {
  try {
    const { id } = req.params
    const expenses = await readExpenses()
    const filteredExpenses = expenses.filter((exp) => exp.id !== id)

    if (expenses.length === filteredExpenses.length) {
      return res.status(404).json({ error: "Expense not found" })
    }

    await writeExpenses(filteredExpenses)
    res.status(204).send()
  } catch (error) {
    res.status(500).json({ error: "Failed to delete expense" })
  }
})

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Expenditure API is running" })
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
