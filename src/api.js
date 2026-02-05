const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000'

async function handleResponse(res) {
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || res.statusText)
  }
  return res.json().catch(() => ({}))
}

export async function getLeaveRequests() {
  const res = await fetch(`${API_BASE}/leave-requests`)
  return handleResponse(res)
}

export async function createLeaveRequest(payload) {
  const res = await fetch(`${API_BASE}/leave-requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse(res)
}

export async function submitTestResult(requestId, result) {
  const res = await fetch(`${API_BASE}/leave-requests/${requestId}/test-result`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(result),
  })
  return handleResponse(res)
}

export async function updateLeaveRequest(requestId, payload) {
  const res = await fetch(`${API_BASE}/leave-requests/${requestId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse(res)
}

export default {
  getLeaveRequests,
  createLeaveRequest,
  submitTestResult,
  updateLeaveRequest,
}
