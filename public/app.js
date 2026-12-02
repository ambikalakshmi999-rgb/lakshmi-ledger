const money = new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR'});
const category = value => value.trim().toLowerCase();
let tab = 'journal';
let month = new Date().toISOString().slice(0,7);
let day;
document.querySelectorAll('[data-tab]').forEach(button => button.onclick = () => {
  tab = button.dataset.tab;
  render();
});
function moveMonth(offset) {
  const date = new Date(month + '-01T12:00:00Z');
  date.setUTCMonth(date.getUTCMonth() + offset);
  month = date.toISOString().slice(0,7);
  day = undefined;
  render();
  $(offset < 0 ? '#previous' : '#next').focus();
}
function render() {
  document.querySelectorAll('[data-tab]').forEach(button => button.setAttribute('aria-pressed',button.dataset.tab === tab));
  const first = new Date(month + '-01T12:00:00Z');
  const monthLabel = first.toLocaleDateString('en-IN',{month:'long',year:'numeric',timeZone:'UTC'});
  const expenses = rows('expenses').filter(row => row.data.Date.startsWith(month));
  const total = list => list.reduce((sum,row) => sum + Math.round(row.data.Amount * 100),0) / 100;
  let html = '<section class="panel">';
  if (tab !== 'renewals') html += '<div class="month"><button id="previous" aria-label="Previous month">‹</button><h2>' +
    escape(monthLabel) + '</h2><button id="next" aria-label="Next month">›</button></div>';
  if (tab === 'journal') {
    const days = new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
    const visible = expenses.filter(row => !day || Number(row.data.Date.slice(-2)) === day)
      .sort((a,b) => b.data.Date.localeCompare(a.data.Date));
    html += '<p>Monthly spending <strong>' + money.format(total(expenses)) + '</strong></p>' +
      '<div class="calendar">' + ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => '<small>'+d+'</small>').join('') +
      '<span></span>'.repeat(first.getUTCDay()) + Array.from({length:days},(_,i) => {
        const n = i + 1;
        const amount = total(expenses.filter(row => Number(row.data.Date.slice(-2)) === n));
        return '<button data-day="'+n+'" aria-label="'+ escape(monthLabel + ', day ' + n + ', ' + money.format(amount)) +
          '" aria-pressed="'+(day===n)+'">'+n+'<small>'+(amount ? escape(money.format(amount)) : '')+'</small></button>';
      }).join('') + '</div><div class="controls">' + editButton('expenses',null,'Add expense') +
      (day ? '<button id="whole-month">Show whole month</button>' : '') + '</div>' +
      visible.map(row => '<div class="entry"><div><strong>' + escape(row.data.Name) + '</strong><br><small>' +
        escape(row.data.Date + ' · ' + row.data.Category) + '</small></div><div>' + money.format(row.data.Amount) +
        ' ' + editButton('expenses',row) + '</div></div>').join('') + (visible.length ? '' : '<p>No expenses for this period.</p>');
  } else if (tab === 'budget') {
    html += editButton('budgets',null,'Add category limit') + rows('budgets').map(row => {
      const spent = total(expenses.filter(item => category(item.data.Category) === category(row.data.Category)));
      const limit = row.data.Limit;
      return '<div class="entry budget"><div><strong>' + escape(row.data.Category) + '</strong><br>' + money.format(spent) +
        ' spent of ' + money.format(limit) + '<meter aria-label="Budget used" max="' + (limit || 1) + '" value="' +
        Math.min(limit,spent) + '"></meter>' + (spent > limit ? 'Over by ' : 'Remaining ') + money.format(Math.abs(limit-spent)) +
        '</div>' + editButton('budgets',row) + '</div>';
    }).join('');
  } else {
    html += '<h2>Subscriptions</h2>' + editButton('subscriptions',null,'Add subscription') +
      [...rows('subscriptions')].sort((a,b) => a.data.Renewal.localeCompare(b.data.Renewal)).map(row =>
        '<div class="entry"><div><strong>' + escape(row.data.Service) + '</strong><br><small>' +
        escape(row.data.Renewal + ' · ' + row.data.Status) + '</small></div><div>' +
        money.format(row.data['Monthly cost']) + ' / month ' + editButton('subscriptions',row) + '</div></div>').join('');
  }
  $('#ledger').innerHTML = html + '</section>';
  if ($('#previous')) $('#previous').onclick = () => moveMonth(-1);
  if ($('#next')) $('#next').onclick = () => moveMonth(1);
  if ($('#whole-month')) $('#whole-month').onclick = () => { day = undefined; render(); $('[data-day]').focus(); };
  document.querySelectorAll('[data-day]').forEach(button => button.onclick = () => {
    day = Number(button.dataset.day); render(); $('[data-day="'+day+'"]').focus();
  });
}
