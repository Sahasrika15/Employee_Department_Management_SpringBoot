import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE = 'http://localhost:8080/api';

function App() {
  const [activeTab, setActiveTab] = useState('employees'); // 'employees' or 'departments'
  
  // Data State
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  
  // Modals
  const [empModal, setEmpModal] = useState({ open: false, isEdit: false });
  const [deptModal, setDeptModal] = useState(false);
  const [transferModal, setTransferModal] = useState({ open: false, empId: null });

  // Form State
  const [empForm, setEmpForm] = useState({ id: null, name: '', email: '', salary: '', departmentId: '' });
  const [deptForm, setDeptForm] = useState({ name: '' });
  const [transferDeptId, setTransferDeptId] = useState('');
  
  // Filter
  const [filterDept, setFilterDept] = useState('');

  // ---------------- FETCHING DATA ----------------
  const fetchDepartments = async () => {
    try {
      const res = await fetch(`${API_BASE}/departments`);
      const data = await res.json();
      setDepartments(data);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchEmployees = async () => {
    try {
      const url = filterDept ? `${API_BASE}/departments/${filterDept}/employees` : `${API_BASE}/employees`;
      const res = await fetch(url);
      const data = await res.json();
      setEmployees(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [filterDept, activeTab]);

  // ---------------- HANDLERS ---------------- //

  // EMPLOYEES
  const openEmpModal = (emp = null) => {
    if (emp) {
      setEmpForm({ ...emp });
      setEmpModal({ open: true, isEdit: true });
    } else {
      setEmpForm({ id: null, name: '', email: '', salary: '', departmentId: '' });
      setEmpModal({ open: true, isEdit: false });
    }
  };

  const saveEmployee = async (e) => {
    e.preventDefault();
    try {
      const url = empModal.isEdit ? `${API_BASE}/employees/${empForm.id}` : `${API_BASE}/employees`;
      const method = empModal.isEdit ? 'PUT' : 'POST';
      
      const payload = { ...empForm, salary: parseFloat(empForm.salary), departmentId: parseInt(empForm.departmentId) };
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        setEmpModal({ open: false, isEdit: false });
        fetchEmployees();
      } else {
        const err = await res.json();
        alert(err.message || 'Error occurred');
      }
    } catch (error) {
      console.error(error);
    }
  };

  const deleteEmployee = async (id) => {
    if(!window.confirm("Are you sure?")) return;
    const res = await fetch(`${API_BASE}/employees/${id}`, { method: 'DELETE' });
    if(res.ok) fetchEmployees();
  };

  const executeTransfer = async () => {
    if(!transferDeptId) return alert("Select a department");
    try {
      const res = await fetch(`${API_BASE}/employees/${transferModal.empId}/transfer?departmentId=${transferDeptId}`, { method: 'PUT' });
      if(res.ok) {
        setTransferModal({ open: false, empId: null });
        fetchEmployees();
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to transfer');
      }
    } catch(e) { console.error(e); }
  };

  // DEPARTMENTS
  const saveDepartment = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/departments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: deptForm.name })
      });
      if(res.ok) {
        setDeptModal(false);
        setDeptForm({ name: '' });
        fetchDepartments();
      } else {
        const err = await res.json();
        alert(err.message);
      }
    } catch(e) { console.error(e); }
  };

  const deleteDepartment = async (id) => {
    if(!window.confirm("Are you sure?")) return;
    const res = await fetch(`${API_BASE}/departments/${id}`, { method: 'DELETE' });
    if(res.ok) {
      fetchDepartments();
    } else {
      const err = await res.json();
      alert(err.message || "Cannot delete department");
    }
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar Layout */}
      <aside className="sidebar">
        <div className="logo">
          <h2>🏢 EMS Workspace</h2>
        </div>
        <nav className="menu">
          <a href="#" className={activeTab === 'employees' ? 'active' : ''} onClick={() => setActiveTab('employees')}>
            Employees
          </a>
          <a href="#" className={activeTab === 'departments' ? 'active' : ''} onClick={() => setActiveTab('departments')}>
            Departments
          </a>
        </nav>
      </aside>

      <main className="main-content">
        {activeTab === 'employees' && (
          <>
            <header className="topbar">
              <h1>Employee Directory</h1>
              <div className="actions">
                <select className="search-input" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
                  <option value="">All Departments</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <button className="btn btn-primary" onClick={() => openEmpModal()}>+ Add Employee</button>
              </div>
            </header>

            <div className="table-card">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Salary</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.length > 0 ? employees.map((emp) => (
                    <tr key={emp.id}>
                      <td>#{emp.id}</td>
                      <td style={{ fontWeight: 600 }}>{emp.name}</td>
                      <td className="text-muted">{emp.email}</td>
                      <td><span className="badge">{emp.departmentName}</span></td>
                      <td>${emp.salary.toLocaleString()}</td>
                      <td>
                        <button className="btn btn-edit" onClick={() => openEmpModal(emp)}>Edit</button>
                        <button className="btn btn-transfer" onClick={() => setTransferModal({ open: true, empId: emp.id })}>Transfer</button>
                        <button className="btn btn-danger" onClick={() => deleteEmployee(emp.id)}>Delete</button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan="6" style={{textAlign:"center", padding:"30px", color:"#6B7280"}}>No employees found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'departments' && (
          <>
            <header className="topbar">
              <h1>Manage Departments</h1>
              <div className="actions">
                <button className="btn btn-primary" onClick={() => setDeptModal(true)}>+ New Department</button>
              </div>
            </header>

            <div className="table-card">
              <table>
                <thead>
                  <tr><th>ID</th><th>Department Name</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {departments.map((dept) => (
                    <tr key={dept.id}>
                      <td>#{dept.id}</td>
                      <td style={{ fontWeight: 600 }}>{dept.name}</td>
                      <td>
                        <button className="btn btn-danger" onClick={() => deleteDepartment(dept.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>

      {/* --- MODALS --- */}
      
      {/* Employee Modal */}
      {empModal.open && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h2>{empModal.isEdit ? 'Edit Employee' : 'New Employee'}</h2>
              <button className="close-btn" onClick={() => setEmpModal({open: false})}>×</button>
            </div>
            <form onSubmit={saveEmployee}>
              <div className="input-group">
                <label>Full Name</label>
                <input type="text" value={empForm.name} onChange={e => setEmpForm({...empForm, name: e.target.value})} required />
              </div>
              <div className="input-group">
                <label>Email Address</label>
                <input type="email" value={empForm.email} onChange={e => setEmpForm({...empForm, email: e.target.value})} required />
              </div>
              <div className="input-group">
                <label>Yearly Salary</label>
                <input type="number" min="1" value={empForm.salary} onChange={e => setEmpForm({...empForm, salary: e.target.value})} required />
              </div>
              <div className="input-group">
                <label>Department</label>
                <select className="search-input" style={{width: '100%'}} value={empForm.departmentId} onChange={e => setEmpForm({...empForm, departmentId: e.target.value})} required>
                  <option value="" disabled>Select a Department...</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setEmpModal({open: false})}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Employee</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Department Modal */}
      {deptModal && (
        <div className="modal-overlay">
          <div className="modal-box" style={{maxWidth: '400px'}}>
            <div className="modal-header">
              <h2>Create Department</h2>
              <button className="close-btn" onClick={() => setDeptModal(false)}>×</button>
            </div>
            <form onSubmit={saveDepartment}>
              <div className="input-group">
                <label>Department Name</label>
                <input type="text" placeholder="e.g. Engineering" value={deptForm.name} onChange={e => setDeptForm({name: e.target.value})} required />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setDeptModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Modal */}
      {transferModal.open && (
        <div className="modal-overlay">
          <div className="modal-box" style={{maxWidth: '400px'}}>
            <div className="modal-header">
              <h2>Transfer Employee</h2>
              <button className="close-btn" onClick={() => setTransferModal({open:false})}>×</button>
            </div>
            <div className="input-group mt-3">
              <label>Select New Department</label>
              <select className="search-input" style={{width: '100%'}} value={transferDeptId} onChange={e => setTransferDeptId(e.target.value)}>
                <option value="">-- Choose --</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setTransferModal({open:false})}>Cancel</button>
              <button className="btn btn-primary" onClick={executeTransfer}>Execute Transfer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
