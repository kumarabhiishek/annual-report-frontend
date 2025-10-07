import React, { useEffect, useState } from "react";
import { Pie, Line } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title } from "chart.js";
import { saveAs } from "file-saver";

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title);

const LS_KEY = "finance_expenses_v1";

export default function ExpenseSummary() {
  const [form, setForm] = useState({
    date: "",
    category: "Staff Salary",
    department: "",
    amount: "",
    notes: ""
  });
  const [expenses, setExpenses] = useState([]);
  const [filterYear, setFilterYear] = useState("all");
  const categories = ["Staff Salary","Infrastructure & Maintenance","Utilities","Events & Functions","Lab & Library","Miscellaneous"];

  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);
    if(raw) setExpenses(JSON.parse(raw));
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(expenses));
  }, [expenses]);

  function handleChange(e){
    setForm({...form, [e.target.name]: e.target.value});
  }
  function addExpense(e){
    e.preventDefault();
    if(!form.date || !form.amount) { alert("Date and amount required"); return; }
    const rec = {
      id: Date.now(),
      ...form,
      amount: Number(form.amount),
      year: new Date(form.date).getFullYear()
    };
    setExpenses(prev => [...prev, rec]);
    setForm({ date:"", category:"Staff Salary", department:"", amount:"", notes:"" });
  }

  function deleteExpense(id){
    if(!window.confirm("Delete this expense?")) return;
    setExpenses(prev => prev.filter(p=>p.id!==id));
  }

  // filters
  const visible = filterYear === "all" ? expenses : expenses.filter(e => e.year === Number(filterYear));

  // pie data
  const catMap = {};
  visible.forEach(e => catMap[e.category] = (catMap[e.category]||0) + e.amount);
  const pieData = { labels: Object.keys(catMap), datasets:[{ data: Object.values(catMap), backgroundColor:["#4caf50","#2196f3","#ff9800","#e91e63","#9c27b0","#00bcd4"] }] };

  // line (yearly totals)
  const yearMap = {};
  expenses.forEach(e => yearMap[e.year] = (yearMap[e.year]||0) + e.amount);
  const sortedYears = Object.keys(yearMap).sort();
  const lineData = { labels: sortedYears, datasets:[{ label:"Yearly Expenses (₹)", data: sortedYears.map(y=>yearMap[y]), borderColor:"#3f51b5", fill:false }] };

  // export CSV
  const exportCSV = () => {
    const header = ["Date","Category","Department","Amount","Notes","Year"];
    const rows = visible.map(r => [r.date, r.category, r.department, r.amount, (r.notes||""), r.year]);
    const csv = [header, ...rows].map(r => r.map(cell => `"${(cell||"").toString().replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type:"text/csv;charset=utf-8;" });
    saveAs(blob, "expenses.csv");
  };

  // years for filter dropdown
  const years = Array.from(new Set(expenses.map(e=>e.year))).sort((a,b)=>b-a);

  return (
    <div className="space-y-6">
      {/* Add Expense Form */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6 text-center">Enter Expense</h3>
        <form onSubmit={addExpense} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input 
              type="date" 
              name="date" 
              value={form.date} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
              required 
            />
            <select 
              name="category" 
              value={form.category} 
              onChange={handleChange}
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            >
              {categories.map(c => <option key={c} value={c} className="text-gray-800">{c}</option>)}
            </select>
            <input 
              name="department" 
              placeholder="Department (optional)" 
              value={form.department} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
            <input 
              type="number" 
              name="amount" 
              placeholder="Amount (₹)" 
              value={form.amount} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
              required 
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              name="notes" 
              placeholder="Description / Notes" 
              value={form.notes} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent md:col-span-2"
            />
            <button 
              className="bg-white text-blue-700 hover:bg-blue-50 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              type="submit"
            >
              Save Expense
            </button>
            <button 
              type="button" 
              className="bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-semibold transition-all duration-300 border border-white/20 hover:scale-105"
              onClick={()=>{ setForm({date:"",category:"Staff Salary",department:"",amount:"",notes:""}) }}
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Distribution */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
          <div className="flex flex-col md:flex-row justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-white">Category Distribution</h3>
            <div className="flex gap-2 mt-4 md:mt-0">
              <select 
                value={filterYear} 
                onChange={e=>setFilterYear(e.target.value)}
                className="bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
              >
                <option value="all" className="text-gray-800">All Years</option>
                {years.map(y => <option key={y} value={y} className="text-gray-800">{y}</option>)}
              </select>
              <button 
                className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl font-semibold transition-all duration-300 border border-white/20 hover:scale-105"
                onClick={exportCSV}
              >
                Export CSV
              </button>
            </div>
          </div>
          <div className="h-64 flex items-center justify-center">
            <Pie 
              data={pieData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                  }
                }
              }}
            />
          </div>
        </div>

        {/* Yearly Trend */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
          <h3 className="text-xl font-bold text-white mb-4 text-center">Yearly Trend</h3>
          <div className="h-64 flex items-center justify-center">
            <Line 
              data={lineData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true
                  }
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Detailed Expenses Table */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6 text-center">
          Detailed Expenses ({visible.length})
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-white">
            <thead>
              <tr className="border-b border-white/20">
                <th className="py-3 px-4 text-left">Date</th>
                <th className="py-3 px-4 text-left">Category</th>
                <th className="py-3 px-4 text-left">Department</th>
                <th className="py-3 px-4 text-left">Amount (₹)</th>
                <th className="py-3 px-4 text-left">Notes</th>
                <th className="py-3 px-4 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.slice().reverse().map(r => (
                <tr key={r.id} className="border-b border-white/10 hover:bg-white/5">
                  <td className="py-3 px-4">{r.date}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-white/10 rounded-lg text-sm">
                      {r.category}
                    </span>
                  </td>
                  <td className="py-3 px-4">{r.department || "-"}</td>
                  <td className="py-3 px-4 font-semibold">₹{r.amount.toLocaleString()}</td>
                  <td className="py-3 px-4 max-w-xs truncate">{r.notes || "-"}</td>
                  <td className="py-3 px-4">
                    <button 
                      className="bg-red-500/20 hover:bg-red-500/30 text-red-200 px-3 py-1 rounded-lg border border-red-400/50 transition-all duration-200 hover:scale-105"
                      onClick={()=>deleteExpense(r.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-white/70">
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}