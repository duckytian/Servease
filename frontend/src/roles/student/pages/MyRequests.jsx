import { cardClass, eyebrowClass, statusBadgeClasses, subTextClass } from './classes.js'
import { statusClass } from './data.js'

function MyRequests({ requests, onOpen }) {
  return (
    <section className={cardClass} aria-labelledby="my-requests-title">
      <div className="flex flex-col gap-3 border-b border-[#E7DFD0] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className={eyebrowClass}>Status Tracker</p>
        </div>
        <span className="rounded-full border border-[#E7DFD0] bg-[#FBF9F5] px-3 py-1 text-[11px] font-bold text-[#073B23]">
          {requests.length} {requests.length === 1 ? 'request' : 'requests'}
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[980px] table-fixed border-collapse text-left text-[12px] align-middle">
          <colgroup>
            <col className="w-[120px]" />
            <col className="w-[140px]" />
            <col className="w-[220px]" />
            <col className="w-[130px]" />
            <col className="w-[140px]" />
            <col className="w-auto" />
            <col className="w-[90px]" />
          </colgroup>
          <thead>
            <tr className="border-b border-[#E7DFD0] bg-[#FBF9F5] text-[11px] font-bold uppercase tracking-wider text-[#8A7344]">
              <th className="py-3 px-4 whitespace-nowrap">Ref No.</th>
              <th className="py-3 px-4 whitespace-nowrap">Department</th>
              <th className="py-3 px-4">Type of Request</th>
              <th className="py-3 px-4 whitespace-nowrap">Date Submitted</th>
              <th className="py-3 px-4 text-center whitespace-nowrap">Current Status</th>
              <th className="py-3 px-4">Staff Remarks</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E7DFD0]">
            {requests.length === 0 ? (
              <tr>
                <td className="py-12 text-center text-[12px] text-[#8A7344]" colSpan={7}>
                  No requests yet. Your submitted requests will appear here.
                </td>
              </tr>
            ) : (
              requests.map((request) => (
                <tr className="transition-colors duration-150 hover:bg-[#FBF9F5]" key={request.ref}>
                  <td className="py-3 px-4 font-bold text-[#073B23] whitespace-nowrap">{request.ref}</td>
                  <td className="py-3 px-4 font-semibold text-[#073B23] whitespace-nowrap">{request.department || '—'}</td>
                  <td className="py-3 px-4 font-semibold text-[#073B23]">
                    {request.shortType ? `${request.shortType} · ${request.type}` : request.type}
                  </td>
                  <td className="py-3 px-4 text-[#8A7344] whitespace-nowrap">{request.date}</td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${statusBadgeClasses[statusClass(request.status)]}`}>
                      {request.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[#8A7344]">
                    <span className="block truncate" title={request.remarks || ''}>
                      {request.remarks || '—'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      className="rounded px-2.5 py-1 text-[12px] font-bold text-[#073B23] transition-colors hover:bg-[#FBF9F5] hover:underline"
                      type="button"
                      onClick={() => onOpen(request)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default MyRequests
