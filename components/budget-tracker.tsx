"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { AlertTriangle, CheckCircle, Plus, Edit2, Check, X, Trash2 } from "lucide-react"
import { useFinance } from "@/contexts/finance-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"

const categories = [
  "Food",
  "Transport",
  "Entertainment",
  "Rent",
  "Utilities",
  "Healthcare",
  "Shopping",
  "Education",
  "Other",
]

export function BudgetTracker() {
  const { budgets, updateBudget, deleteBudget, transactions } = useFinance()
  const [isAddingBudget, setIsAddingBudget] = useState(false)
  const [newBudget, setNewBudget] = useState({ category: "", limit: "" })
  const [editingBudget, setEditingBudget] = useState<string | null>(null)
  const [editValue, setEditValue] = useState("")

  // Get categories that already have transactions but no budget
  const usedCategories = Array.from(new Set(transactions.filter((t) => t.type === "expense").map((t) => t.category)))
  const availableCategories = [...categories, ...usedCategories.filter((cat) => !categories.includes(cat))].filter(
    (cat) => !budgets.find((b) => b.category === cat),
  )

  const handleAddBudget = () => {
    if (newBudget.category && Number.parseFloat(newBudget.limit) > 0) {
      updateBudget(newBudget.category, Number.parseFloat(newBudget.limit))
      setNewBudget({ category: "", limit: "" })
      setIsAddingBudget(false)
    }
  }

  const handleEditBudget = (category: string, currentLimit: number) => {
    setEditingBudget(category)
    setEditValue(currentLimit.toString())
  }

  const handleSaveEdit = (category: string) => {
    if (editValue && Number.parseFloat(editValue) > 0) {
      updateBudget(category, Number.parseFloat(editValue))
    }
    setEditingBudget(null)
    setEditValue("")
  }

  const handleCancelEdit = () => {
    setEditingBudget(null)
    setEditValue("")
  }

  return (
    <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Budget Tracker</CardTitle>
            {availableCategories.length > 0 && (
              <Button
                onClick={() => setIsAddingBudget(!isAddingBudget)}
                size="sm"
                variant="outline"
                className="text-blue-600 border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Budget
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <AnimatePresence>
            {isAddingBudget && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 space-y-3"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="budget-category">Category</Label>
                    <Select
                      value={newBudget.category}
                      onValueChange={(value) => setNewBudget((prev) => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableCategories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="budget-limit">Budget Limit</Label>
                    <Input
                      id="budget-limit"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={newBudget.limit}
                      onChange={(e) => setNewBudget((prev) => ({ ...prev, limit: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleAddBudget} size="sm" className="bg-green-600 hover:bg-green-700">
                    Add Budget
                  </Button>
                  <Button onClick={() => setIsAddingBudget(false)} size="sm" variant="outline">
                    Cancel
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {budgets.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <div className="mb-4">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium mb-2">No budgets set</h3>
                <p className="text-sm">Start by adding a budget to track your spending limits.</p>
              </div>
            </div>
          ) : (
            budgets.map((budget, index) => {
              const percentage = budget.limit > 0 ? (budget.spent / budget.limit) * 100 : 0
              const isOverBudget = percentage > 100
              const isEditing = editingBudget === budget.category

              return (
                <motion.div
                  key={budget.category}
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 * index }}
                  className="space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900 dark:text-white">{budget.category}</span>
                      {isOverBudget ? (
                        <AlertTriangle className="h-4 w-4 text-red-500" />
                      ) : percentage > 80 ? (
                        <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      ) : (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      {isEditing ? (
                        <div className="flex items-center space-x-2">
                          <Input
                            type="number"
                            step="0.01"
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            className="w-24 h-8 text-sm"
                            placeholder="0.00"
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleSaveEdit(budget.category)}
                            className="h-8 w-8 p-0 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleCancelEdit}
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            NPR {budget.spent.toLocaleString()} / NPR {budget.limit.toLocaleString()}
                          </span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleEditBudget(budget.category, budget.limit)}
                            className="h-8 w-8 p-0 text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
                          >
                            <Edit2 className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteBudget(budget.category)}
                            className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                            aria-label={`Delete ${budget.category} budget`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>

                  <Progress value={Math.min(percentage, 100)} className="h-2" />

                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>{percentage.toFixed(1)}% used</span>
                    <span className={isOverBudget ? "text-red-500" : "text-green-500"}>
                      NPR {Math.abs(budget.limit - budget.spent).toLocaleString()}{" "}
                      {isOverBudget ? "over budget" : "remaining"}
                    </span>
                  </div>
                </motion.div>
              )
            })
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
