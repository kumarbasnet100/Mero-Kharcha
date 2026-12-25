"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

export interface Transaction {
  id: string
  amount: number
  category: string
  description: string
  date: string
  type: "income" | "expense"
}

export interface Budget {
  category: string
  limit: number
  spent: number
}

interface FinanceContextType {
  transactions: Transaction[]
  budgets: Budget[]
  addTransaction: (transaction: Omit<Transaction, "id">) => void
  deleteTransaction: (id: string) => void
  updateBudget: (category: string, limit: number) => void
  deleteBudget: (category: string) => void
  selectedMonth: string
  setSelectedMonth: (month: string) => void
  selectedCategory: string
  setSelectedCategory: (category: string) => void
  filteredTransactions: Transaction[]
  clearAllData: () => void
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined)

// Storage keys
const TRANSACTIONS_KEY = "finance_transactions"
const BUDGETS_KEY = "finance_budgets"

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [selectedMonth, setSelectedMonth] = useState<string>("all")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [isLoaded, setIsLoaded] = useState(false)

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const savedTransactions = localStorage.getItem(TRANSACTIONS_KEY)
      const savedBudgets = localStorage.getItem(BUDGETS_KEY)

      if (savedTransactions) {
        setTransactions(JSON.parse(savedTransactions))
      }

      if (savedBudgets) {
        // Drop the zero-limit budgets that older versions created automatically
        setBudgets(JSON.parse(savedBudgets).filter((budget: Budget) => budget.limit > 0))
      }
    } catch (error) {
      console.error("Error loading data from localStorage:", error)
    } finally {
      setIsLoaded(true)
    }
  }, [])

  // Save transactions to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions))
      } catch (error) {
        console.error("Error saving transactions to localStorage:", error)
      }
    }
  }, [transactions, isLoaded])

  // Save budgets to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(BUDGETS_KEY, JSON.stringify(budgets))
      } catch (error) {
        console.error("Error saving budgets to localStorage:", error)
      }
    }
  }, [budgets, isLoaded])

  const addTransaction = (transaction: Omit<Transaction, "id">) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    }
    setTransactions((prev) => [newTransaction, ...prev])

    // Update budget spent amount, if this category has a budget
    if (transaction.type === "expense") {
      setBudgets((prev) =>
        prev.map((budget) =>
          budget.category === transaction.category ? { ...budget, spent: budget.spent + transaction.amount } : budget,
        ),
      )
    }
  }

  const deleteTransaction = (id: string) => {
    const transaction = transactions.find((t) => t.id === id)
    if (transaction && transaction.type === "expense") {
      setBudgets((prev) =>
        prev.map((budget) =>
          budget.category === transaction.category
            ? { ...budget, spent: Math.max(0, budget.spent - transaction.amount) }
            : budget,
        ),
      )
    }
    setTransactions((prev) => prev.filter((t) => t.id !== id))
  }

  const updateBudget = (category: string, limit: number) => {
    setBudgets((prev) => {
      const existingBudget = prev.find((b) => b.category === category)
      if (existingBudget) {
        return prev.map((b) => (b.category === category ? { ...b, limit } : b))
      } else {
        // Calculate spent amount for this category
        const spent = transactions
          .filter((t) => t.type === "expense" && t.category === category)
          .reduce((sum, t) => sum + t.amount, 0)
        return [...prev, { category, limit, spent }]
      }
    })
  }

  const deleteBudget = (category: string) => {
    setBudgets((prev) => prev.filter((b) => b.category !== category))
  }

  const clearAllData = () => {
    setTransactions([])
    setBudgets([])
    localStorage.removeItem(TRANSACTIONS_KEY)
    localStorage.removeItem(BUDGETS_KEY)
  }

  const filteredTransactions = transactions.filter((transaction) => {
    const monthMatch = selectedMonth === "all" || new Date(transaction.date).toISOString().slice(0, 7) === selectedMonth
    const categoryMatch = selectedCategory === "all" || transaction.category === selectedCategory
    return monthMatch && categoryMatch
  })

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        budgets,
        addTransaction,
        deleteTransaction,
        updateBudget,
        deleteBudget,
        selectedMonth,
        setSelectedMonth,
        selectedCategory,
        setSelectedCategory,
        filteredTransactions,
        clearAllData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  )
}

export function useFinance() {
  const context = useContext(FinanceContext)
  if (!context) {
    throw new Error("useFinance must be used within FinanceProvider")
  }
  return context
}
