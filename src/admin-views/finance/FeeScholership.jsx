import React, { useEffect, useState } from "react";
import { Bar, Pie } from "react-chartjs-2";
import { saveAs } from "file-saver";

const LS_KEY = "finance_fees_v1";

export default function FeeScholarship() {
  const [form, setForm] = useState({ studentId:"", dept:"CSE", feeTotal:"", feePaid:"", scholarship:"no", scholarshipType:"", scholarshipAmount:"" });
  const [records, setRecords] = useState([]);
  const depts = ["CSE","ME","EE","CE","MBA","MTech","PhD"];

  useEffect(()=> {
    const raw = localStorage.getItem(LS_KEY);
    if(raw) setRecords(JSON.parse(raw));
  },[]);
  useEffect(()=> localStorage.setItem(LS_KEY, JSON.stringify(records)), [records]);

  function handleChange(e){ setForm({...form, [e.target.name]: e.target.value }); }
  function addRecord(e){
    e.preventDefault();
    if(!form.studentId || !form.feeTotal) { alert("Student ID and total fee required"); return; }
    const rec = { id:Date.now(), studentId:form.studentId, dept:form.dept, feeTotal:Number(form.feeTotal), feePaid:Number(form.feePaid||0), feePending: (Number(form.feeTotal)-Number(form.feePaid||0)), scholarship: form.scholarship==="yes", scholarshipType: form.scholarshipType, scholarshipAmount: Number(form.scholarshipAmount||0) };
    setRecords(prev => [...prev, rec]);
    setForm({ studentId:"", dept:"CSE", feeTotal:"", feePaid:"", scholarship:"no", scholarshipType:"", scholarshipAmount:"" });
  }

  function deleteRecord(id){ if(!window.confirm("Delete this record?")) return; setRecords(prev => prev.filter(r=>r.id!==id)); }

  // aggregated data
  const feesByDept = {};
  let totalFee = 0, totalScholar=0, totalPending=0, totalStudentsWithScholar=0;
  records.forEach(r => {
    feesByDept[r.dept] = (feesByDept[r.dept]||0) + r.feePaid;
    totalFee += r.feePaid;
    totalScholar += r.scholarshipAmount||0;
    totalPending += r.feePending;
    if(r.scholarship) totalStudentsWithScholar++;
  });

  const barData = { labels: Object.keys(feesByDept), datasets:[{ label:"Fee Collected (₹)", data:Object.values(feesByDept), backgroundColor:"#009688" }] };
  const pieData = { labels:["Fees","Scholarships"], datasets:[{ data:[totalFee, totalScholar], backgroundColor:["#3f51b5","#ff5722"] }] };

  // export CSV all records
  function exportCSV(){
    const header = ["StudentID","Dept","FeeTotal","FeePaid","Pending","Scholarship","ScholarshipType","ScholarshipAmt"];
    const rows = records.map(r => [r.studentId,r.dept,r.feeTotal,r.feePaid,r.feePending,r.scholarship ? "Yes":"No", r.scholarshipType||"", r.scholarshipAmount||0]);
    const csv = [header, ...rows].map(r => r.map(c=>`"${(""+c).replace(/"/g,'""')}"`).join(",")).join("\n");
    saveAs(new Blob([csv],{type:"text/csv;charset=utf-8;"}),"fee_scholarship.csv");
  }

  return (
    <div className="space-y-6">
      {/* Add Student Fee Form */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl">
        <h3 className="text-2xl font-bold text-white mb-6 text-center">Add Student Fee / Scholarship</h3>
        <form onSubmit={addRecord} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input 
              name="studentId" 
              placeholder="Student ID / Roll No." 
              value={form.studentId} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
              required 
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
              type="number" 
              name="feeTotal" 
              placeholder="Total Fee" 
              value={form.feeTotal} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
              required
            />
            <input 
              type="number" 
              name="feePaid" 
              placeholder="Fee Paid" 
              value={form.feePaid} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <select 
              name="scholarship" 
              value={form.scholarship} 
              onChange={handleChange}
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            >
              <option value="no" className="text-gray-800">No Scholarship</option>
              <option value="yes" className="text-gray-800">Scholarship</option>
            </select>
            <input 
              name="scholarshipType" 
              placeholder="Scholarship Type" 
              value={form.scholarshipType} 
              onChange={handleChange} 
              className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
            />
            <input 
              type="number" 
              name="scholarshipAmount" 
              placeholder="Scholarship Amount" 
              value={form.scholarshipAmount} 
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
              onClick={()=>setForm({studentId:"",dept:"CSE",feeTotal:"",feePaid:"",scholarship:"no",scholarshipType:"",scholarshipAmount:""})}
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
          <h3 className="text-xl font-bold text-white mb-4 text-center">Department-wise Fee Collected</h3>
          <div className="h-64 flex items-center justify-center">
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
        
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
          <h3 className="text-xl font-bold text-white mb-4 text-center">Fee vs Scholarships</h3>
          <div className="h-48 flex items-center justify-center mb-4">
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
          <div className="space-y-2 text-white">
            <div className="flex justify-between">
              <strong>Total Fee Collected:</strong>
              <span>₹{totalFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <strong>Total Scholarships Paid:</strong>
              <span>₹{totalScholar.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <strong>Pending Fees:</strong>
              <span className="text-red-300">₹{totalPending.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <strong>Students with Scholarship:</strong>
              <span>{totalStudentsWithScholar}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Student Records Table */}
      <div className="bg-white/10 backdrop-blur-md rounded-3xl p-6 border border-white/20 shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-white">
            Student Fee / Scholarship Table ({records.length})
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
                <th className="py-3 px-4 text-left">StudentID</th>
                <th className="py-3 px-4 text-left">Dept</th>
                <th className="py-3 px-4 text-left">Fee Paid</th>
                <th className="py-3 px-4 text-left">Pending</th>
                <th className="py-3 px-4 text-left">Scholarship</th>
                <th className="py-3 px-4 text-left">Type</th>
                <th className="py-3 px-4 text-left">Amt</th>
                <th className="py-3 px-4 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {records.slice().reverse().map(r => (
                <tr key={r.id} className="border-b border-white/10 hover:bg-white/5">
                  <td className="py-3 px-4">{r.studentId}</td>
                  <td className="py-3 px-4">{r.dept}</td>
                  <td className="py-3 px-4">₹{r.feePaid.toLocaleString()}</td>
                  <td className="py-3 px-4 text-red-300">₹{r.feePending.toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs ${r.scholarship ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                      {r.scholarship ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="py-3 px-4">{r.scholarshipType||"-"}</td>
                  <td className="py-3 px-4">₹{(r.scholarshipAmount||0).toLocaleString()}</td>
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
                  <td colSpan={8} className="py-8 px-4 text-center text-white/70">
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