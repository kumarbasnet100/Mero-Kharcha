"use client"

import type React from "react"

import { motion } from "framer-motion"
import { PlusCircle, TrendingUp, BarChart3 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  title: string
  description: string
  icon: React.ReactNode
  action?: {
    label: string
    onClick: () => void
  }
}

export function EmptyState({ title, description, icon, action }: EmptyStateProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-12">
      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">{title}</h3>
      <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-sm mx-auto">{description}</p>
      {action && (
        <Button onClick={action.onClick} className="bg-blue-600 hover:bg-blue-700">
          <PlusCircle className="h-4 w-4 mr-2" />
          {action.label}
        </Button>
      )}
    </motion.div>
  )
}

export function TransactionsEmptyState() {
  return (
    <EmptyState
      title="No transactions yet"
      description="Start tracking your finances by adding your first transaction."
      icon={<TrendingUp className="h-8 w-8 text-gray-400" />}
    />
  )
}

export function ChartEmptyState() {
  return (
    <EmptyState
      title="No expense data"
      description="Add some expense transactions to see your spending breakdown."
      icon={<BarChart3 className="h-8 w-8 text-gray-400" />}
    />
  )
}
