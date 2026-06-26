

let family = [];


const roleEmoji = role => ({
  Father:      '👨',
  Mother:      '👩',
  Son:         '👦',
  Daughter:    '👧',
  Grandfather: '👴',
  Grandmother: '👵'
}[role] || '👤');


function calcRisk(member) {
  let score = 0;
  if (member.diabetes === 'yes') score += 2;
  if (member.pressure !== 'no')  score += 2;
  if (member.heart    === 'yes') score += 3;
  if (member.smoking  === 'yes') score += 2;
  if (member.activity === 'low') score += 1;
  if (member.age > 60)           score += 2;

  if (score >= 6) return 'High';
  if (score >= 3) return 'Medium';
  return 'Low';
}


function calcFutureRisk(member) {
  let base = 10;
  if (member.diabetes === 'yes') base += 15;
  if (member.pressure !== 'no')  base += 12;
  if (member.heart    === 'yes') base += 18;
  if (member.smoking  === 'yes') base += 10;
  if (member.activity === 'low') base += 8;
  if (member.age > 60)           base += 10;
  return Math.min(base, 95);
}


function calcHealthScore() {
  if (!family.length) return 0;
  let total = 0;
  family.forEach(m => {
    let s = 100;
    if (m.diabetes === 'yes') s -= 18;
    if (m.pressure !== 'no')  s -= 15;
    if (m.heart    === 'yes') s -= 20;
    if (m.smoking  === 'yes') s -= 12;
    if (m.activity === 'low') s -= 8;
    if (m.age > 60)           s -= 5;
    total += Math.max(s, 0);
  });
  return Math.round(total / family.length);
}


function getRecommendations(member) {
  const recs = [];

  if (member.diabetes === 'yes') {
    recs.push('Blood sugar test within 30 days');
    recs.push('Reduce sugar intake');
    recs.push('Exercise 3 times/week');
  }
  if (member.pressure === 'high') {
    recs.push('Weekly blood pressure monitoring');
    recs.push('Reduce salt intake');
    recs.push('Limit caffeine');
  }
  if (member.pressure === 'low') {
    recs.push('Stay hydrated – drink 8 glasses/day');
    recs.push('Avoid standing up too quickly');
  }
  if (member.heart === 'yes') {
    recs.push('Cardiologist follow-up every 3 months');
    recs.push('Avoid strenuous activity without clearance');
  }
  if (member.smoking === 'yes') {
    recs.push('Smoking cessation program recommended');
    recs.push('Annual lung function test');
  }
  if (member.activity === 'low') {
    recs.push('Walk 30 min daily');
    recs.push('Reduce screen time');
    recs.push('Take the stairs');
  }
  if (member.age > 60) {
    recs.push('Monthly blood sugar monitoring');
    recs.push('Annual comprehensive health checkup');
  }
  if (!recs.length) {
    recs.push('Maintain current healthy lifestyle');
    recs.push('Annual preventive checkup recommended');
  }
  return recs;
}


function getAlerts(member) {
  const alerts = [];
  if (member.diabetes === 'yes') alerts.push('Blood Sugar Test Due – schedule within 30 days');
  if (member.pressure !== 'no')  alerts.push('Blood Pressure Check Due – monitor this week');
  if (member.heart    === 'yes') alerts.push('Cardiac Follow-up Required – contact cardiologist');
  if (member.smoking  === 'yes') alerts.push('Smoking Risk Alert – health risk elevated');
  return alerts;
}


function renderFamily() {
  const ul = document.getElementById('familyList');

  if (!family.length) {
    ul.innerHTML = `
      <li style="background:none;border:none;cursor:default;pointer-events:none;
                 color:var(--text-muted);text-align:center;padding:16px">
        No members yet. Add one above.
      </li>`;
    return;
  }

  ul.innerHTML = family.map((m, i) => {
    const risk    = calcRisk(m);
    const badgeCls = risk === 'High' ? 'badge-danger'
                   : risk === 'Medium' ? 'badge-warn'
                   : 'badge-ok';

    const conditionBadges = [];
    if (m.diabetes !== 'no')  conditionBadges.push(`<span class="badge badge-danger">Diabetes</span>`);
    if (m.pressure !== 'no')  conditionBadges.push(`<span class="badge badge-warn">BP</span>`);
    if (m.heart    === 'yes') conditionBadges.push(`<span class="badge badge-danger">Heart</span>`);
    if (m.smoking  === 'yes') conditionBadges.push(`<span class="badge badge-warn">Smoker</span>`);

    return `
      <li onclick="showMember(${i})">
        <span>
          ${roleEmoji(m.role)}
          <strong>${m.name}</strong> · ${m.role} · Age ${m.age}
        </span>
        <div class="member-badges">
          ${conditionBadges.join('')}
          <span class="badge ${badgeCls}">${risk} Risk</span>
        </div>
      </li>`;
  }).join('');
}


function showMember(index) {
  const m          = family[index];
  const risk       = calcRisk(m);
  const futureRisk = calcFutureRisk(m);
  const recs       = getRecommendations(m);
  const riskCls    = risk === 'High'   ? 'risk-high'
                   : risk === 'Medium' ? 'risk-medium'
                   : 'risk-low';

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-name">${roleEmoji(m.role)} ${m.name}</div>
    <div class="modal-role">${m.role} · Age ${m.age}</div>
    <span class="risk-pill ${riskCls}">Risk Level: ${risk}</span>

    <div class="info-grid">
      <div class="info-item">
        <div class="lbl">Diabetes</div>
        <div class="val" style="color:${m.diabetes === 'yes' ? 'var(--danger)' : 'var(--accent)'}">
          ${m.diabetes === 'yes' ? 'Yes ⚠' : 'No ✔'}
        </div>
      </div>
      <div class="info-item">
        <div class="lbl">Blood Pressure</div>
        <div class="val" style="color:${m.pressure !== 'no' ? 'var(--warn)' : 'var(--accent)'}">
          ${m.pressure === 'high' ? 'High ⚠' : m.pressure === 'low' ? 'Low ⚠' : 'Normal ✔'}
        </div>
      </div>
      <div class="info-item">
        <div class="lbl">Heart Disease</div>
        <div class="val" style="color:${m.heart === 'yes' ? 'var(--danger)' : 'var(--accent)'}">
          ${m.heart === 'yes' ? 'Yes ⚠' : 'No ✔'}
        </div>
      </div>
      <div class="info-item">
        <div class="lbl">Activity</div>
        <div class="val" style="color:${m.activity === 'low' ? 'var(--warn)' : m.activity === 'high' ? 'var(--accent)' : 'var(--primary)'}">
          ${m.activity.charAt(0).toUpperCase() + m.activity.slice(1)}
        </div>
      </div>
    </div>

    <div class="modal-section-title">AI Recommendations</div>
    ${recs.map(r => `<div class="rec-item">${r}</div>`).join('')}

    <div class="modal-section-title">Future Risk Estimate</div>
    <div style="display:flex;justify-content:space-between;font-size:.82rem;
                color:var(--text-muted);margin-bottom:4px">
      <span>10-Year Disease Risk</span>
      <span><strong>${futureRisk}%</strong></span>
    </div>
    <div class="future-risk-bar">
      <div class="future-risk-fill" style="width:${futureRisk}%"></div>
    </div>
  `;

  document.getElementById('memberModal').classList.add('open');
}

/* Close modal */
document.getElementById('modalClose').onclick = () =>
  document.getElementById('memberModal').classList.remove('open');

document.getElementById('memberModal').onclick = e => {
  if (e.target === document.getElementById('memberModal'))
    document.getElementById('memberModal').classList.remove('open');
};


document.getElementById('addBtn').onclick = () => {
  const name = document.getElementById('name').value.trim();
  const age  = Number(document.getElementById('age').value);

  if (!name || !age) {
    alert('Please fill in Name and Age.');
    return;
  }

  family.push({
    name,
    age,
    role:     document.getElementById('role').value,
    diabetes: document.getElementById('diabetes').value,
    pressure: document.getElementById('pressure').value,
    heart:    document.getElementById('heart').value,
    smoking:  document.getElementById('smoking').value,
    activity: document.getElementById('activity').value,
  });

  renderFamily();

  // Clear inputs
  document.getElementById('name').value = '';
  document.getElementById('age').value  = '';
};

document.getElementById('analyzeBtn').onclick = () => {
  if (!family.length) {
    alert('Add at least one family member first.');
    return;
  }

  document.getElementById('results').classList.remove('hidden');

  // Detect family-wide patterns
  const diabeticMembers = family.filter(m => m.diabetes === 'yes');
  const pressureMembers = family.filter(m => m.pressure !== 'no');
  const heartMembers    = family.filter(m => m.heart    === 'yes');
  const smokingMembers  = family.filter(m => m.smoking  === 'yes');

  let patternsHTML = '';

  if (diabeticMembers.length >= 2)
    patternsHTML += `
      <div class="pattern-alert">
        <h4>⚠ Family Diabetes Pattern Detected</h4>
        <p>Affected: ${diabeticMembers.map(m => `${roleEmoji(m.role)} ${m.name}`).join(', ')}</p>
      </div>`;

  if (pressureMembers.length >= 2)
    patternsHTML += `
      <div class="pattern-alert">
        <h4>⚠ Family Hypertension Pattern Detected</h4>
        <p>Affected: ${pressureMembers.map(m => `${roleEmoji(m.role)} ${m.name}`).join(', ')}</p>
      </div>`;

  if (heartMembers.length >= 2)
    patternsHTML += `
      <div class="pattern-alert">
        <h4>⚠ Family Heart Disease Pattern Detected</h4>
        <p>Affected: ${heartMembers.map(m => `${roleEmoji(m.role)} ${m.name}`).join(', ')}</p>
      </div>`;

  if (smokingMembers.length >= 2)
    patternsHTML += `
      <div class="pattern-alert">
        <h4>⚠ Multiple Smokers Detected</h4>
        <p>Affected: ${smokingMembers.map(m => `${roleEmoji(m.role)} ${m.name}`).join(', ')}</p>
      </div>`;

  if (!patternsHTML)
    patternsHTML = `
      <div class="pattern-alert"
           style="background:var(--accent-light);border-color:var(--accent)">
        <h4 style="color:var(--accent)">✅ No Family Disease Patterns Found</h4>
        <p style="color:#0a5e44">
          Great news – no recurring conditions detected across family members.
        </p>
      </div>`;

  document.getElementById('patternsContainer').innerHTML = patternsHTML;

  // Family Health Score
  const score = calcHealthScore();
  document.getElementById('scoreNum').textContent = `${score} / 100`;
  setTimeout(() => {
    document.getElementById('scoreBarFill').style.width = score + '%';
  }, 100);

  // Recommendations Tab
  document.getElementById('recsContainer').innerHTML = family.map(m => `
    <div class="rec-card">
      <h4>${roleEmoji(m.role)} ${m.name}</h4>
      ${getRecommendations(m).map(r => `<div class="rec-item">${r}</div>`).join('')}
    </div>`).join('');

  // Alerts Tab
  let alertsHTML = '';
  family.forEach(m => {
    getAlerts(m).forEach(a => {
      alertsHTML += `
        <div class="alert-item">
          <strong>📢 ${m.name}</strong>${a}
        </div>`;
    });
  });

  document.getElementById('alertsContainer').innerHTML = alertsHTML ||
    `<div style="text-align:center;color:var(--accent);padding:20px">
       ✅ No urgent alerts for any family member
     </div>`;

  document.getElementById('results').scrollIntoView({ behavior: 'smooth', block: 'start' });
};


document.getElementById('improveBtn').onclick = () => {
  const newScore = Math.min(calcHealthScore() + 22, 100);
  document.getElementById('scoreNum').textContent    = `${newScore} / 100 ✨`;
  document.getElementById('scoreBarFill').style.width = newScore + '%';
};


document.getElementById('predictBtn').onclick = () => {
  const avgRisk   = Math.round(
    family.reduce((sum, m) => sum + calcFutureRisk(m), 0) / (family.length || 1)
  );
  const afterRisk = Math.max(Math.round(avgRisk * 0.35), 8);

  document.getElementById('predictContent').innerHTML = `
    <div class="predict-grid">
      <div class="predict-item">
        <div class="p-val">${avgRisk}%</div>
        <div class="p-lbl">Current Average Risk</div>
      </div>
      <div class="predict-item after">
        <div class="p-val">${afterRisk}%</div>
        <div class="p-lbl">After Recommendations 🎉</div>
      </div>
    </div>
    <p style="font-size:.82rem;color:var(--text-muted);margin-top:12px;text-align:center">
      Based on following all AI recommendations consistently
    </p>`;
};

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
  };
});
