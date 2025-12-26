document.addEventListener('DOMContentLoaded', initDashboard);

let currentUser = null;

async function initDashboard() {
    try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) throw new Error('Not authenticated');
        currentUser = await res.json();

        document.getElementById('user-info').innerText = `Hello, ${currentUser.name} (${currentUser.role})`;

        if (currentUser.role === 'Parent') {
            document.getElementById('parent-view').classList.remove('hidden');
            loadParentData();
        } else if (currentUser.role === 'Counselor' || currentUser.role === 'Teacher') {
            document.getElementById('counselor-view').classList.remove('hidden');
            loadCounselorData();
        } else {
            alert('Role not fully implemented for dashboard demo');
        }

    } catch (err) {
        window.location.href = '/login.html';
    }
}

// --- Parent Logic ---
async function loadParentData() {
    // Load Children
    const res = await fetch('/api/students/my');
    const students = await res.json();
    const list = document.getElementById('children-list');

    list.innerHTML = students.map(s => `
        <div class="card">
            <h4>${s.name} (${s.age} yrs) - Risk: ${s.riskLevel}</h4>
            <button onclick="takeAssessment('${s._id}')">Take Assessment</button>
            <button onclick="viewReport('${s._id}')">View History</button>
            <a href="/api/assessments/export/${s._id}" target="_blank"><button class="secondary">Download Report (Gzip)</button></a>
        </div>
    `).join('');

    // Load Appointments
    const appRes = await fetch('/api/appointments');
    const apps = await appRes.json();
    document.getElementById('parent-appointments').innerHTML = apps.map(a => `
        <p>${new Date(a.appointment_date).toDateString()} - ${a.status} (${a.notes})</p>
    `).join('');
}

document.getElementById('add-student-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('s-name').value;
    const age = document.getElementById('s-age').value;
    const grade = document.getElementById('s-grade').value;

    await fetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, age, grade })
    });
    loadParentData();
});

// --- Counselor Logic ---
async function loadCounselorData() {
    const res = await fetch('/api/students');
    const students = await res.json();
    document.getElementById('all-students-list').innerHTML = students.map(s => `
         <div class="card">
            <h4>${s.name} (Parent: ${s.parentId?.fullName || 'N/A'})</h4>
             <p>Risk Level: ${s.riskLevel}</p>
            <button onclick="viewReport('${s._id}')">View History</button>
        </div>
    `).join('');

    const appRes = await fetch('/api/appointments');
    const apps = await appRes.json();
    document.getElementById('counselor-appointments').innerHTML = apps.map(a => `
        <div style="margin-bottom:10px">
            <strong>${new Date(a.appointment_date).toDateString()}</strong> - ${a.status}
            ${a.status === 'Pending' ? `<button onclick="updateAppt('${a.id}', 'Confirmed')">Confirm</button>` : ''}
        </div>
    `).join('');
}

async function updateAppt(id, status) {
    await fetch('/api/appointments/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status })
    });
    loadCounselorData();
}

function takeAssessment(id) {
    // Simple prompt for demo, ideally a modal or page
    const score = prompt("Enter Assessment Score (0-100) for demo purposes:");
    if (score) {
        fetch('/api/assessments/submit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                studentId: id,
                answers: { q1: "sample answer" },
                totalScore: parseInt(score),
                remarks: "Quick assessment"
            })
        }).then(() => {
            alert('Assessment Submitted');
            loadParentData();
        });
    }
}

function viewReport(id) {
    fetch(`/api/assessments/history/${id}`)
        .then(res => res.json())
        .then(data => {
            alert('History: \n' + data.map(d => `${d.date}: Score ${d.totalScore}`).join('\n'));
        });
}
