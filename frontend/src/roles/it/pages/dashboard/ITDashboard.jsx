import { useEffect, useMemo, useState } from 'react'
import { updateStatus, useDeptRequests } from '../../../../data/requestsApi.js'
import { useToast, ToastContainer } from '../../../../components/Toast.jsx'
import ITLayout from '../../components/ITLayout.jsx'
import DashboardOverview from './dashboardOverview.jsx'
import RequestDetails from '../RequestDetails.jsx'
import RequestTable from '../RequestTable.jsx'
import UpdateStatusModal from '../UpdateStatusModal.jsx'

function ITDashboard({ user, onLogout }) {
  const [activeNav, setActiveNav] = useState('dashboard')
  const { requests: apiRequests, reload: reloadRequests } = useDeptRequests('it')
  const [requests, setRequests] = useState(apiRequests)
  useEffect(() => { setRequests(apiRequests) }, [apiRequests])
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [updatingRequest, setUpdatingRequest] = useState(null)
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
  const { toasts, showToast, dismissToast } = useToast()

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsUpdateModalOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const statusCounts = useMemo(() => {
    const counts = { Pending: 0, Processing: 0, Completed: 0, Rejected: 0 }
    requests.forEach((request) => {
      if (counts[request.status] !== undefined) counts[request.status]++
    })
    return counts
  }, [requests])

  const activeFilterStatus =
    activeNav === 'pending'
      ? 'Pending'
      : activeNav === 'processing'
        ? 'Processing'
        : activeNav === 'completed'
          ? 'Completed'
          : null

  const handleNavigate = (navKey) => {
    setActiveNav(navKey)
    setSelectedRequest(null)
  }

  const handleSaveStatusUpdate = async ({ ref, newStatus, remarks, technician }) => {
    try {
      const updated = await updateStatus('it', ref, { newStatus, remarks, assignedStaff: technician || updatingRequest?.assignedStaff })
      await reloadRequests()
      if (selectedRequest?.ref === ref) setSelectedRequest(updated)
      setIsUpdateModalOpen(false)
      setUpdatingRequest(null)
      showToast(`Request ${ref} updated to ${newStatus}.`, 'success')
    } catch (err) {
      showToast(`Failed to update request: ${err.message}`, 'error')
    }
  }

  return (
    <ITLayout
      activeNav={activeNav}
      user={user}
      onNavigate={handleNavigate}
      onLogout={onLogout}
      statusCounts={statusCounts}
      totalCount={requests.length}
      overlays={
        <>
          {isUpdateModalOpen && updatingRequest && (
            <UpdateStatusModal
              key={updatingRequest.ref}
              request={updatingRequest}
              isOpen={isUpdateModalOpen}
              onClose={() => {
                setIsUpdateModalOpen(false)
                setUpdatingRequest(null)
              }}
              onSave={handleSaveStatusUpdate}
            />
          )}
          <ToastContainer toasts={toasts} onClose={dismissToast} />
        </>
      }
    >
      {selectedRequest ? (
        <RequestDetails
          request={selectedRequest}
          onBack={() => setSelectedRequest(null)}
          onOpenUpdateModal={(request) => {
            setUpdatingRequest(request)
            setIsUpdateModalOpen(true)
          }}
        />
      ) : activeNav === 'dashboard' ? (
        <DashboardOverview
          requests={requests}
          statusCounts={statusCounts}
          onOpenRequest={setSelectedRequest}
          onNavigate={handleNavigate}
        />
      ) : (
        <RequestTable
          key={activeFilterStatus || 'all-requests'}
          requests={requests}
          activeFilterStatus={activeFilterStatus}
          onOpenRequest={setSelectedRequest}
          onShowToast={showToast}
        />
      )}
    </ITLayout>
  )
}

export default ITDashboard