import React from "react";
import { Outlet, NavLink } from "react-router-dom";

export default function Finance() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-indigo-800 text-white">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-72 h-72 bg-blue-600 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-indigo-600 rounded-full filter blur-3xl opacity-20 animate-pulse delay-1000"></div>
      </div>

      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-white/10 backdrop-blur-md border-b border-white/10 shadow-lg">
        <div className="w-full px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 bg-white rounded-xl shadow-lg flex items-center justify-center">
                <span className="text-blue-700 font-bold text-lg">💰</span>
              </div>
              <div>
                <h1 className="text-2xl md:text-4xl font-bold text-white">
                  College Finance Dashboard
                </h1>
                <p className="text-sm mt-1 text-blue-200">
                  Enter, manage & visualize yearly financial activities
                </p>
              </div>
            </div>
            <div className="flex gap-4">
              <button 
                onClick={() => window.history.back()}
                className="bg-white/20 hover:bg-white/30 text-white px-6 py-2 rounded-lg font-medium transition-all duration-300 backdrop-blur-sm border border-white/20 hover:scale-105"
              >
                Back to Admin
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="fixed top-24 w-full z-40 bg-white/5 backdrop-blur-md border-b border-white/10 py-4">
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex items-center justify-center gap-8">
            <NavLink 
              to="/finance/expensesummary" 
              className={({ isActive }) => 
                `px-6 py-3 rounded-xl font-semibold transition-all duration-300 backdrop-blur-sm border ${
                  isActive 
                    ? 'bg-white text-blue-700 border-white shadow-lg' 
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20 hover:scale-105'
                }`
              }
            >
              Expense Summary
            </NavLink>
            <NavLink 
              to="/finance/feescholership" 
              className={({ isActive }) => 
                `px-6 py-3 rounded-xl font-semibold transition-all duration-300 backdrop-blur-sm border ${
                  isActive 
                    ? 'bg-white text-blue-700 border-white shadow-lg' 
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20 hover:scale-105'
                }`
              }
            >
              Fee & Scholarship
            </NavLink>
            <NavLink 
              to="/finance/budgetallocation" 
              className={({ isActive }) => 
                `px-6 py-3 rounded-xl font-semibold transition-all duration-300 backdrop-blur-sm border ${
                  isActive 
                    ? 'bg-white text-blue-700 border-white shadow-lg' 
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20 hover:scale-105'
                }`
              }
            >
              Budget Allocation
            </NavLink>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-48 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}