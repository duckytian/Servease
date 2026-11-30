import { useEffect, useMemo, useState } from 'react'
import { updateOsasStatus, useOsasRequests } from '../../../../data/osasApi.js'
import { useToast, ToastContainer } from '../../../../components/Toast.jsx'
import OSASLayout from '../../components/OSASLayout.jsx'
import DashboardOverview from './DashboardOverview.jsx'
import RequestDetails from './RequestDetails.jsx'
import RequestTable from './RequestTable.jsx'
import UpdateStatusModal from './UpdateStatusModal.jsx'

function OSASDashboard({ user, onLogout }) {
  const [activeNav, setActiveNav] = useState('dashboard')
  const { requests: allRequests, error: loadError, reload } = useOsasRequests()
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [updatingRequest, setUpdatingRequest] = useState(null)
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false)
  const { toasts, showToast, dismissToast } = useToast()
  const requests = useMemo(
    () => allRequests.filter((request) => request.department?.toLowerCase() === 'osas'),
    [allRequests],
  )

  useEffect(() => {
    if (loadError) showToast(loadError, 'error')
  }, [loadError])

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

  const activeFilterStatus = {
    pending: 'Pending',
    processing: 'Processing',
    completed: 'Completed',
    rejected: 'Rejected',
  }[activeNav] ?? null

  const handleSaveStatusUpdate = async ({ ref, newStatus, remarks, assignedStaff }) => {
    try {
      const updated = await updateOsasStatus(ref, { newStatus, remarks, assignedStaff })
      await reload()
      if (selectedRequest?.ref === ref) setSelectedRequest(updated)
      setIsUpdateModalOpen(false)
      setUpdatingRequest(null)
      showToast(`Request ${ref} updated to ${newStatus}.`, 'success')
    } catch (err) {
      showToast(`Failed to update request: ${err.message}`, 'error')
    }
  }

  const handleNavigate = (navKey) => {
    setActiveNav(navKey)
    setSelectedRequest(null)
  }

  return (
    <OSASLayout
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
          key={activeNav}
          requests={requests}
          activeFilterStatus={activeFilterStatus}
          onOpenRequest={setSelectedRequest}
          onShowToast={showToast}
        />
      )}
    </OSASLayout>
  )
}

export default OSASDashboard