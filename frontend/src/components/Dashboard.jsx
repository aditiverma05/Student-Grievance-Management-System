import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import Navbar from './Navbar'
import GrievanceCard from './GrievanceCard'

const API = 'http://localhost:5000'

function Dashboard() {
  const [grievances, setGrievances] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitLoading, setSubmitLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editFormData, setEditFormData] = useState({ title: '', description: '', category: 'Academic', status: 'Pending' })
  const [form, setForm] = useState({ title: '', description: '', category: 'Academic' })

  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const headers = { Authorization: `Bearer ${token}` }

  useEffect(() => {
    if (!token) { navigate('/'); return; }
    fetchGrievances()
  }, [])

  const fetchGrievances = async () => {
    setLoading(true)
    try {
      const res = await axios.get(`${API}/api/grievances`)
      setGrievances(res.data)
    } catch (err) {
      setError('Failed to load grievances')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/')
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSubmitLoading(true)
    try {
      const res = await axios.post(`${API}/api/grievances`, form, { headers })
      setGrievances([res.data, ...grievances])
      setForm({ title: '', description: '', category: 'Academic' })
      setSuccess('Grievance submitted successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit grievance')
    } finally {
      setSubmitLoading(false)
    }
  }

  const handleSearch = async () => {
    if (!searchTerm.trim()) { fetchGrievances(); return; }
    try {
      const res = await axios.get(`${API}/api/grievances/search?title=${searchTerm}`)
      setGrievances(res.data)
    } catch (err) {
      setError('Search failed')
    }
  }

  const handleEdit = (grievance) => {
    setEditingId(grievance._id)
    setEditFormData({
      title: grievance.title,
      description: grievance.description,
      category: grievance.category,
      status: grievance.status
    })
  }

  const handleSaveEdit = async () => {
    try {
      const res = await axios.put(`${API}/api/grievances/${editingId}`, editFormData, { headers })
      setGrievances(grievances.map(g => g._id === editingId ? res.data : g))
      setEditingId(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this grievance?')) return
    try {
      await axios.delete(`${API}/api/grievances/${id}`, { headers })
      setGrievances(grievances.filter(g => g._id !== id))
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />
      <div className="dashboard-container">

        <div className="add-grievance-form">
          <h3>📝 Submit New Grievance</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input type="text" placeholder="Enter grievance title"
                value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea placeholder="Describe your grievance in detail" rows={3}
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                <option>Academic</option>
                <option>Hostel</option>
                <option>Transport</option>
                <option>Other</option>
              </select>
            </div>
            {error && <p className="error-message">{error}</p>}
            {success && <p className="success-message">{success}</p>}
            <button type="submit" className="btn-primary-custom" disabled={submitLoading}>
              {submitLoading ? 'Submitting...' : 'Submit Grievance'}
            </button>
          </form>
        </div>

        <div className="search-bar">
          <input type="text" placeholder="Search grievances by title..."
            value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()} />
          <button onClick={handleSearch}>Search</button>
          <button onClick={() => { setSearchTerm(''); fetchGrievances(); }}
            style={{ background: '#7f8c8d' }}>Clear</button>
        </div>

        <h3 className="section-title">📋 All Grievances ({grievances.length})</h3>

        {loading ? (
          <p style={{ textAlign: 'center', color: '#bbe1fa' }}>Loading grievances...</p>
        ) : grievances.length === 0 ? (
          <p className="no-items">No grievances found.</p>
        ) : (
          <div className="grievance-grid">
            {grievances.map(g => (
              <GrievanceCard
                key={g._id}
                grievance={g}
                currentUserId={user.id}
                onEdit={handleEdit}
                onDelete={handleDelete}
                editingId={editingId}
                editFormData={editFormData}
                setEditFormData={setEditFormData}
                onSaveEdit={handleSaveEdit}
                onCancelEdit={() => setEditingId(null)}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}

export default Dashboard
