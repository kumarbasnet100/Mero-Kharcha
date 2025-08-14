"use client"

import { useState } from "react"
import { ThemeProvider } from "@/contexts/theme-context"
import { FinanceProvider } from "@/contexts/finance-context"
import { Header } from "@/components/header"
import { FilterControls } from "@/components/filter-controls"
import { StatsCards } from "@/components/stats-cards"
import { ExpenseChart } from "@/components/expense-chart"
import { BudgetTracker } from "@/components/budget-tracker"
import { TransactionList } from "@/components/transaction-list"
import { AddTransactionForm } from "@/components/add-transaction-form"

export default function Dashboard() {
  const [showAddTransaction, setShowAddTransaction] = useState(false)

  return (
    <ThemeProvider>
      <FinanceProvider>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
          <Header />

          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <FilterControls />
            <StatsCards />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <ExpenseChart />
              <BudgetTracker />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <TransactionList />
              <AddTransactionForm autoOpen={showAddTransaction} />
            </div>
          </main>
        </div>
      </FinanceProvider>
    </ThemeProvider>
  )
}
