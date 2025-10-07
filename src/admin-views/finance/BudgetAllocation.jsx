import React, { useEffect, useState } from "react";
import { Doughnut, Bar } from "react-chartjs-2";
import { saveAs } from "file-saver";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from "chart.js";
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const LS_KEY = "finance_budget_v1";

export default function BudgetAllocation(){
  const [form, setForm] = useState({ year:new Date().getFullYear(), dept:"Engineering", allocated:"", utilized:"", project:"" });
  const [records, setRecords] = useState([]);
  const depts = ["Science","Engineering","Arts","Commerce","Special Projects","Research"];

  useEffect(()=> {
    const raw = localStorage.getItem(LS_KEY);
    if(raw) setRecords(JSON.parse(raw));
  },[]);
  useEffect(()=> localStorage.setItem(LS_KEY, JSON.stringify(records)), [records]);

  function handleChange(e){ setForm({...form, [e.target.name]: e.target.value }); }
  function addRecord(e){
    e.preventDefault();
    if(!form.allocated){ alert("Allocated amount required"); return; }
    const rec = { id:Date.now(), year: Number(form.year), dept: form.dept, allocated: Number(form.allocated), utilized: Number(form.utilized||0), project: form.project || "" };
    setRecords(prev => [...prev, rec]);
    setForm({ year:new Date().getFullYear(), dept:"Engineering", allocated:"", utilized:"", project:"" });
  }
  function deleteRecord(id){ if(!window.confirm("Delete?")) return; setRecords(prev => prev.filter(r=>r.id!==id)); }

  // charts
  const labels = records.map(r => `${r.dept} (${r.year})`);
  const allocatedArr = records.map(r=>r.allocated);
  const utilizedArr = records.map(r=>r.utilized);
  const barData = { labels, datasets:[ { label:"Allocated", data:allocatedArr, backgroundColor:"#2196f3" }, { label:"Utilized", data:utilizedArr, backgroundColor:"#4caf50" } ] };

  const totalAllocated = records.reduce((s,r)=>s+r.allocated,0);
  const totalUtilized = records.reduce((s,r)=>s+r.utilized,0);
  const doughData = { labels:["Allocated","Utilized","Remaining"], datasets:[{ data:[totalAllocated,totalUtilized, totalAllocated-totalUtilized], backgroundColor:["#3f51b5","#ff9800","#e91e63"] }] };

  // export
  function exportCSV(){
    const header = ["Year","Department","Allocated","Utilized","Remaining","Project"];
    const rows = records.map(r => [r.year,r.dept,r.allocated,r.utilized, r.allocated-r.utilized, r.project]);
    const csv = [header, ...rows].map(r=>r.map(c=>`"${(""+c).replace(/"/g,'""')}"`).join(",")).join("\n");
    saveAs(new Blob([csv],{type:"text/csv;charset=utf-8;"}),"budget_allocation.csv");
  }

  return (
    <div className="space-y-6">
      {/* Add Budget Allocation Form */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6 text-center">Add Budget Allocation</h3>
        <form onSubmit={addRecord} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input 
              type="number" 
              name="year" 
              value={form.year} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
            <select 
              name="dept" 
              value={form.dept} 
              onChange={handleChange}
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            >
              {depts.map(d=> <option key={d} value={d} className="text-gray-800">{d}</option>)}
            </select>
            <input 
              name="allocated" 
              type="number" 
              placeholder="Allocated Amount" 
              value={form.allocated} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
            <input 
              name="utilized" 
              type="number" 
              placeholder="Utilized Amount" 
              value={form.utilized} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input 
              name="project" 
              placeholder="Project (optional)" 
              value={form.project} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
            <button 
              className="bg-white text-blue-700 hover:bg-blue-50 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
              type="submit"
            >
              Save
            </button>
            <button 
              type="button" 
              className="bg-white/10 hover:bg-white/20 text-white py-3 rounded-xl font-semibold transition-all duration-300 border border-white/20 hover:scale-105"
              onClick={()=>setForm({ year:new Date().getFullYear(), dept:"Engineering", allocated:"", utilized:"", project:"" })}
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department-wise Allocation vs Utilization */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
          <h3 className="text-xl font-bold text-white mb-4 text-center">Department-wise Allocation vs Utilization</h3>
          <div className="h-80 flex items-center justify-center">
            <Bar 
              data={barData} 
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

        {/* Allocation Summary */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
          <h3 className="text-xl font-bold text-white mb-4 text-center">Allocation Summary</h3>
          <div className="h-48 flex items-center justify-center mb-4">
            <Doughnut 
              data={doughData} 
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
          <div className="space-y-2 text-white">
            <div className="flex justify-between">
              <strong>Total Allocated:</strong>
              <span className="text-blue-300">₹{totalAllocated.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <strong>Total Utilized:</strong>
              <span className="text-green-300">₹{totalUtilized.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <strong>Remaining:</strong>
              <span className="text-purple-300">₹{(totalAllocated - totalUtilized).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Budget Table */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-white">
            Budget Table ({records.length})
          </h3>
          <button 
            className="bg-white/10 hover:bg-white/20 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 border border-white/20 hover:scale-105 mt-4 md:mt-0"
            onClick={exportCSV}
          >
            Export CSV
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-white">
            <thead>
              <tr className="border-b border-white/20">
                <th className="py-3 px-4 text-left">Year</th>
                <th className="py-3 px-4 text-left">Department</th>
                <th className="py-3 px-4 text-left">Allocated</th>
                <th className="py-3 px-4 text-left">Utilized</th>
                <th className="py-3 px-4 text-left">Remaining</th>
                <th className="py-3 px-4 text-left">Project</th>
                <th className="py-3 px-4 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {records.slice().reverse().map(r=>(
                <tr key={r.id} className="border-b border-white/10 hover:bg-white/5">
                  <td className="py-3 px-4">{r.year}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-white/10 rounded-lg text-sm">
                      {r.dept}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-blue-300">₹{r.allocated.toLocaleString()}</td>
                  <td className="py-3 px-4 text-green-300">₹{r.utilized.toLocaleString()}</td>
                  <td className={`py-3 px-4 font-semibold ${
                    (r.allocated - r.utilized) >= 0 ? 'text-purple-300' : 'text-red-300'
                  }`}>
                    ₹{(r.allocated - r.utilized).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 max-w-xs truncate">{r.project || "-"}</td>
                  <td className="py-3 px-4">
                    <button 
                      className="bg-red-500/20 hover:bg-red-500/30 text-red-200 px-3 py-1 rounded-lg border border-red-400/50 transition-all duration-200 hover:scale-105"
                      onClick={()=>deleteRecord(r.id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {records.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 px-4 text-center text-white/70">
                    No records yet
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