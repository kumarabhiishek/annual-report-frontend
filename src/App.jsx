
import { useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Dashboard from './component/Dashboard'
import AdminLogin from './Admin/AdminLogin'
import AdminHome1 from './Admin/AdminHome1'
import ComputerScience from './admin-views/academics/ComputerScience';
import Academics from './component/front-views/Academics';
import Finance from './admin-views/finance/Finance'
import FeeScholarship from './admin-views/finance/FeeScholership'
import ExpenseSummary from './admin-views/finance/ExpenseSummary'
import BudgetAllocation from './admin-views/finance/BudgetAllocation'

function App() {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false)
  const [currentView, setCurrentView] = useState("dashboard")

  const handleLogin = (type) => {
    if (type === "admin") {
      setIsAdminLoggedIn(true);
    }
    setCurrentView("home");
  };

  const handleBack = () => {
    setCurrentView("dashboard");
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          currentView === "login" ? (
            <AdminLogin onLogin={handleLogin} onBack={handleBack} />
          ) : (
            <Dashboard 
              isAdminLoggedIn={isAdminLoggedIn} 
              setIsAdminLoggedIn={setIsAdminLoggedIn}
              currentView={currentView}
              setCurrentView={setCurrentView}
            />
          )
        } />
        <Route path="/login" element={<AdminLogin onLogin={handleLogin} onBack={handleBack} />} />
         <Route path="/admin-home1" element={<AdminHome1/>} />
           <Route path="/computer-science" element={<ComputerScience/>} />
            <Route path="/academics" element={<Academics/>} />

              <Route path="/budgetallocation" element={<Finance/>} />
               <Route path="/finance/feescholership" element={<FeeScholarship/>} />
            <Route path="/finance/expensesummary" element={<ExpenseSummary/>} />
              <Route path="/finance/budgetallocation" element={<BudgetAllocation/>} />

      </Routes>
    </BrowserRouter>
  )
}

export default App