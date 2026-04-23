function GrievanceCard({ grievance, currentUserId, onEdit, onDelete, editingId, editFormData, setEditFormData, onSaveEdit, onCancelEdit }) {
  const isOwner = grievance.submittedBy?._id === currentUserId
  const isEditing = editingId === grievance._id

  const formatDate = (dateStr) => {
    const d = new Date(dateStr)
    return d.toLocaleDateString('en-GB')
  }

  const categoryClass = {
    Academic: 'badge-academic',
    Hostel: 'badge-hostel',
    Transport: 'badge-transport',
    Other: 'badge-other'
  }[grievance.category] || 'badge-other'

  const statusClass = grievance.status === 'Resolved' ? 'badge-resolved' : 'badge-pending'

  return (
    <div className="grievance-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
        <span className={`badge-category ${categoryClass}`}>{grievance.category}</span>
        <span className={`badge-status ${statusClass}`}>{grievance.status}</span>
      </div>
      <p className="card-title">{grievance.title}</p>
      <p className="card-description">{grievance.description}</p>
      <p className="card-meta">📅 {formatDate(grievance.date)}</p>
      <p className="card-meta">👤 {grievance.submittedBy?.name}</p>

      {isOwner && !isEditing && (
        <div className="card-actions">
          <button className="btn-edit" onClick={() => onEdit(grievance)}>Edit</button>
          <button className="btn-delete" onClick={() => onDelete(grievance._id)}>Delete</button>
        </div>
      )}

      {isEditing && (
        <div className="edit-form">
          <input
            value={editFormData.title}
            onChange={e => setEditFormData({ ...editFormData, title: e.target.value })}
            placeholder="Title"
          />
          <textarea
            value={editFormData.description}
            onChange={e => setEditFormData({ ...editFormData, description: e.target.value })}
            placeholder="Description"
            rows={3}
          />
          <select
            value={editFormData.category}
            onChange={e => setEditFormData({ ...editFormData, category: e.target.value })}
          >
            <option>Academic</option>
            <option>Hostel</option>
            <option>Transport</option>
            <option>Other</option>
          </select>
          <select
            value={editFormData.status}
            onChange={e => setEditFormData({ ...editFormData, status: e.target.value })}
          >
            <option>Pending</option>
            <option>Resolved</option>
          </select>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button className="btn-save" onClick={onSaveEdit}>Save</button>
            <button className="btn-cancel" onClick={onCancelEdit}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default GrievanceCard
